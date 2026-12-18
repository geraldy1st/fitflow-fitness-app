# FitFlow — fitness & nutrition MVP

Prototype responsive React + Vite app. Profile, workout progress and confirmed meal journal entries are stored in the browser with LocalStorage.

## Start locally

1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set `VITE_MEAL_ANALYSIS_URL` if the Supabase Edge Function is deployed.
4. Run `npm run dev` and open the URL Vite displays.
5. Production build: `npm run build`.

## Development context for AI contributors

The repository also maintains [`AI_CONTEXT.md`](./AI_CONTEXT.md), a continuity note covering the product direction, architecture, current feature status, validated decisions and contribution guardrails. Read it before continuing work across sessions, then verify the current source code and Git branch because the note is a summary and may lag behind implementation.

## Features

- Profile setup: age, sex (for BMR formula), weight, height, goal, activity and equipment.
- Approximate BMR/maintenance calories and macro estimates.
- Exercise catalog and random home/equipment workout generation.
- Full-screen vertical workout player with manual set completion or automatic Tabata intervals and a real football referee whistle. Users can preview and select a local audio file for interval cues; the choice stays on that device.

- Reference-led home overview: rounded profile photo, a real weekly workout progress ring, activity summary and a working start-workout action.
- Timer-first Tabata/manual workout screen with circular countdown progress, WORK/REST phase labels and a clickable exercise demo modal.
- French, English and Spanish interface language selected in the profile; localized exercise guidance, meal ideas, agenda and photo-analysis output.
- Meal ideas and a photo meal scanner with editable food names and serving sizes.
- Circular profile photo on the home screen (square crop, compressed and stored only in the browser profile).
- Weekly agenda activity lists with planned/done counts and meal macro details.
- Timer-first workout player with WORK/REST phase labels and a separate exercise demo modal.
- Nutrition estimates with calories, protein, carbohydrates and fat.
- Daily meal journal: only confirmed meals are added; totals update from confirmed entries.
- Profile, workout count and meal log saved in browser LocalStorage; custom workout audio is stored locally in IndexedDB.

## Meal photo analysis setup (Supabase + OpenAI)

The scanner UI and the server-side Edge Function are in the repository. The AI endpoint is deliberately disabled until you configure your own Supabase project and OpenAI API key.

1. Create a Supabase project and copy its **project reference**.
2. Install the Supabase CLI, log in and link the repository:
   - `supabase login`
   - `supabase link --project-ref YOUR_PROJECT_REF`
3. Apply the global rate-limit table and RPC:
   - `supabase db push`
   - The migration is `supabase/migrations/20261201212312_meal_scan_rate_limit.sql`.
4. Add the OpenAI key as a Supabase secret (never in GitHub, React or a `VITE_*` variable):
   - `supabase secrets set OPENAI_API_KEY=YOUR_OPENAI_API_KEY`
   - Optional: `supabase secrets set OPENAI_MEAL_MODEL=gpt-4.1-mini`
   - Optional: `supabase secrets set FITFLOW_ALLOWED_ORIGINS=https://geraldy1st.github.io,http://localhost:5173`
5. Deploy the function:
   - `supabase functions deploy meal-scan`
   - The function configuration sets `verify_jwt = false` because this prototype does not yet have user accounts. It checks the browser origin and applies a global database-backed quota of 8 scans per IP hash per 10 minutes. Before wider public use, add user authentication or a CAPTCHA and review abuse protection and spending limits.
6. In GitHub, open **Settings → Secrets and variables → Actions → Variables**, then create:
   - Name: `VITE_MEAL_ANALYSIS_URL`
   - Value: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/meal-scan`
7. Push a commit or rerun **Deploy to GitHub Pages**. The workflow injects this public endpoint URL into the Vite build.

For local development, set the same URL in `.env.local`. That file is ignored by Git.

The OpenAI key stays in Supabase Edge Function secrets. The image is resized in the browser, sent to the function for one analysis request, and not added to FitFlow's LocalStorage. The app saves the confirmed food items and estimated macros, not the photo. The endpoint requests `store: false` from the Responses API.

## Deployment

FitFlow supports two separate deployment targets:

- **Netlify production** (`https://fitflow99.netlify.app/`) builds with `npm run build` and publishes `dist`, as declared in `netlify.toml`. The default Vite base path is `/`, which serves assets from the domain root. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Netlify's environment variables for account access; both are browser-visible configuration values, and the publishable key is intended for this use. Their scopes must include **Builds**, and their deploy contexts must include the deployment (for example **Production** and **Deploy Previews**). Vite embeds `VITE_*` variables during `vite build`; they are not read at browser runtime. Each build prints only a `true`/`false` presence diagnostic.
- **GitHub Pages** (`https://geraldy1st.github.io/fitflow-fitness-app/`) is built by `.github/workflows/deploy.yml` with `VITE_BASE_PATH=/fitflow-fitness-app/` so its assets use the project-site subpath.

Do not copy the Pages base path into Netlify's build environment. OAuth redirects are built from the active app origin and path, so the Supabase redirect allow list must include `https://fitflow99.netlify.app/`. Set the Supabase Auth **Site URL** to `https://fitflow99.netlify.app/` so a rejected or missing `redirect_to` cannot fall back to the old GitHub Pages address. The Supabase Google provider's authorized redirect URI remains `https://<project-ref>.supabase.co/auth/v1/callback` in Google Cloud; it is different from the app URL returned to after authentication. Add the Netlify app URL to Supabase Auth → URL Configuration → Redirect URLs. Keep the GitHub Pages URL there only if that deployment is still intentionally supported.

## Safety note

Photo-based portion sizes and nutrition values are approximations, not exact measurements or medical advice. Visible images cannot reliably reveal hidden ingredients, cooking fats or exact serving weights. Review the result before confirming it. Calorie and macro targets are generalized estimates, not strict prescriptions.


## FitFlow accounts and shareable profiles

The dedicated FitFlow Supabase project stores private profile data separately from its public profile projection. Both tables use Row Level Security. Private profile rows are only available to their owner; the public profile projection is readable only while its owner has enabled sharing. Age, sex, weight, height and account email are never copied to the public profile.

For local builds, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local` using the project's URL and **publishable** key. For GitHub Pages builds, add the same names under **Settings → Secrets and variables → Actions → Variables**. For Netlify, set them in **Site configuration → Environment variables**. Only the publishable key belongs in the browser. Never use a secret or service_role key in Vite, GitHub variables, Netlify build variables, or browser code.

Users may keep the app local-only, or create a FitFlow account to sync their profile and publish a limited profile link. Email confirmation may need to be enabled/confirmed in Supabase Auth settings, with the active deployment URL added to the allowed redirect URLs.
