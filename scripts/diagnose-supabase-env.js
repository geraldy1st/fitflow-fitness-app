import { formatSupabaseConfigDiagnostic, getSupabaseConfigStatus } from '../src/services/supabaseConfig.js';

const status = getSupabaseConfigStatus(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

console.info(`[FitFlow build config]\n${formatSupabaseConfigDiagnostic(status)}`);
