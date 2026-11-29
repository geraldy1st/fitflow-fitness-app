const DEFAULT_ORIGINS = [
  "https://geraldy1st.github.io",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

const MAX_BODY_BYTES = 8 * 1024 * 1024;

const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    mealName: { type: "string" },
    items: {
      type: "array",
      minItems: 1,
      maxItems: 15,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          quantityGrams: { type: "number" },
          calories: { type: "number" },
          protein: { type: "number" },
          carbs: { type: "number" },
          fat: { type: "number" }
        },
        required: ["name", "quantityGrams", "calories", "protein", "carbs", "fat"]
      }
    },
    uncertainties: {
      type: "array",
      maxItems: 6,
      items: { type: "string" }
    }
  },
  required: ["mealName", "items", "uncertainties"]
};

function jsonResponse(body: unknown, status: number, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers
    }
  });
}

function allowedOrigins() {
  const configured = Deno.env.get("FITFLOW_ALLOWED_ORIGINS");
  if (!configured) return DEFAULT_ORIGINS;
  return configured.split(",").map((origin) => origin.trim()).filter(Boolean);
}

function cleanNumber(value: unknown, min = 0, max = 10000) {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.round(Math.min(max, Math.max(min, parsed)) * 10) / 10;
}


function getOutputText(payload: Record<string, unknown>) {
  if (typeof payload.output_text === "string") return payload.output_text;

  const output = Array.isArray(payload.output) ? payload.output : [];
  const textParts: string[] = [];
  for (const item of output as Array<Record<string, unknown>>) {
    if (item.type !== "message" || !Array.isArray(item.content)) continue;
    for (const part of item.content as Array<Record<string, unknown>>) {
      if (part.type === "output_text" && typeof part.text === "string") {
        textParts.push(part.text);
      }
    }
  }
  return textParts.join("\n");
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  const originList = allowedOrigins();
  const corsOrigin = originList.includes(origin) ? origin : "";

  const corsHeaders: HeadersInit = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Vary": "Origin"
  };

  if (req.method === "OPTIONS") {
    if (!corsOrigin) return new Response(null, { status: 403 });
    return new Response("ok", { headers: { ...corsHeaders, "Access-Control-Allow-Origin": corsOrigin } });
  }

  if (!corsOrigin) {
    return jsonResponse({ error: "Origine non autorisée." }, 403);
  }

  const headers = { ...corsHeaders, "Access-Control-Allow-Origin": corsOrigin };

  if (req.method !== "POST") return jsonResponse({ error: "Méthode non autorisée." }, 405, headers);

  const contentLength = Number(req.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: "La photo est trop volumineuse." }, 413, headers);
  }

  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) {
    return jsonResponse({ error: "Le service d’analyse IA n’est pas configuré." }, 503, headers);
  }

  let imageDataUrl = "";
  try {
    const body = await req.json();
    imageDataUrl = typeof body?.imageDataUrl === "string" ? body.imageDataUrl : "";
  } catch {
    return jsonResponse({ error: "Requête invalide." }, 400, headers);
  }

  const match = imageDataUrl.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match || imageDataUrl.length > MAX_BODY_BYTES) {
    return jsonResponse({ error: "Format de photo invalide ou fichier trop volumineux." }, 400, headers);
  }

  // Global quota stored in Supabase Postgres; only hashed client IPs are persisted.
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  let serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!serviceKey) {
    try {
      const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
      serviceKey = secretKeys.default || "";
    } catch {
      serviceKey = "";
    }
  }
  if (!supabaseUrl || !serviceKey) {
    return jsonResponse({ error: "Le service de limitation d’usage n’est pas configuré." }, 503, headers);
  }

  const ip = (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown")
    .split(",")[0].trim().slice(0, 100);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(ip + ":" + serviceKey)
  );
  const ipHash = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0")).join("");

  let quotaResponse: Response;
  try {
    quotaResponse = await fetch(supabaseUrl + "/rest/v1/rpc/consume_meal_scan_quota", {
      method: "POST",
      headers: {
        "apikey": serviceKey,
        "Authorization": "Bearer " + serviceKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ p_ip_hash: ipHash, p_limit: 8, p_window_seconds: 600 })
    });
  } catch {
    return jsonResponse({ error: "Impossible de vérifier la limite d’analyses. Réessaie plus tard." }, 503, headers);
  }

  if (!quotaResponse.ok) {
    console.error("Meal scan quota check failed:", quotaResponse.status);
    return jsonResponse({ error: "Le contrôle de quota n’est pas encore installé dans Supabase." }, 503, headers);
  }

  const quotaRows = await quotaResponse.json().catch(() => []);
  const quota = Array.isArray(quotaRows) ? quotaRows[0] : quotaRows;
  if (!quota?.allowed) {
    return jsonResponse(
      { error: "Tu as atteint la limite de 8 analyses par tranche de 10 minutes. Réessaie un peu plus tard." },
      429,
      { ...headers, "Retry-After": String(quota?.retry_after || 600) }
    );
  }

  const model = Deno.env.get("OPENAI_MEAL_MODEL") || "gpt-4.1-mini";

  const prompt = [
    "Tu es un assistant d'estimation nutritionnelle visuelle pour FitFlow.",
    "Analyse uniquement le repas visible sur la photo. Réponds en français.",
    "Identifie les aliments et estime la portion comestible visible en grammes.",
    "Pour chaque aliment, donne les calories, protéines, glucides et lipides correspondant à la quantité estimée indiquée.",
    "Utilise des valeurs nutritionnelles plausibles pour des aliments préparés de manière courante.",
    "N'invente pas les ingrédients invisibles. Si l'huile, le beurre, les sauces, la peau, le sucre ou une garniture sont incertains, mentionne-le dans uncertainties.",
    "N'affirme jamais connaître le poids exact à partir d'une photo. Les grammes et macros sont des estimations visuelles.",
    "Si l'image n'est pas un repas ou ne permet pas une identification raisonnable, retourne un seul élément nommé 'Repas non identifiable' avec des valeurs à zéro et explique le problème dans uncertainties.",
    "N'ajoute aucun conseil médical, aucun diagnostic et aucune consigne de régime.",
    "Ne déduis pas les macros à partir d'un objectif calorique. Estime chaque aliment séparément puis laisse l'application additionner les résultats."
  ].join(" ");

  let openAiResponse: Response;
  try {
    openAiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        store: false,
        max_output_tokens: 1800,
        input: [{
          role: "user",
          content: [
            { type: "input_text", text: prompt },
            { type: "input_image", image_url: imageDataUrl, detail: "high" }
          ]
        }],
        text: {
          format: {
            type: "json_schema",
            name: "fitflow_meal_estimate",
            strict: true,
            schema
          }
        }
      })
    });
  } catch {
    return jsonResponse({ error: "Impossible de joindre le service IA. Réessaie dans un instant." }, 502, headers);
  }

  if (!openAiResponse.ok) {
    const errorText = await openAiResponse.text();
    console.error("OpenAI meal scan failed:", openAiResponse.status, errorText.slice(0, 500));
    return jsonResponse(
      { error: openAiResponse.status === 429
        ? "Le service IA est temporairement très sollicité. Réessaie plus tard."
        : "L’analyse n’a pas abouti. Réessaie avec une autre photo." },
      502,
      headers
    );
  }

  let openAiPayload: Record<string, unknown>;
  try {
    openAiPayload = await openAiResponse.json();
  } catch {
    return jsonResponse({ error: "La réponse du service IA est illisible." }, 502, headers);
  }

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(getOutputText(openAiPayload));
  } catch {
    return jsonResponse({ error: "Le service IA n’a pas fourni de résultat exploitable." }, 502, headers);
  }

  const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
  const items = rawItems.slice(0, 15).map((raw: Record<string, unknown>) => ({
    name: String(raw.name || "Aliment").trim().slice(0, 90) || "Aliment",
    quantityGrams: cleanNumber(raw.quantityGrams, 1, 3000),
    calories: cleanNumber(raw.calories, 0, 5000),
    protein: cleanNumber(raw.protein, 0, 500),
    carbs: cleanNumber(raw.carbs, 0, 700),
    fat: cleanNumber(raw.fat, 0, 500)
  })).filter((item) => item.name !== "Repas non identifiable");

  if (items.length === 0) {
    const note = Array.isArray(parsed.uncertainties) && parsed.uncertainties.length
      ? String(parsed.uncertainties[0]).slice(0, 180)
      : "Essaie une photo plus nette.";
    return jsonResponse({ error: "Je n’arrive pas à identifier le repas. " + note }, 422, headers);
  }

  const uncertainties = Array.isArray(parsed.uncertainties)
    ? parsed.uncertainties.map((item) => String(item).slice(0, 180)).slice(0, 6)
    : [];

  return jsonResponse({
    mealName: String(parsed.mealName || "Mon repas").slice(0, 90),
    items,
    uncertainties
  }, 200, headers);
});
