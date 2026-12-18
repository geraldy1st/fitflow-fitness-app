export function getSupabaseConfigStatus(supabaseUrl, publishableKey) {
  return {
    urlPresent: typeof supabaseUrl === 'string' && supabaseUrl.trim().length > 0,
    publishableKeyPresent: typeof publishableKey === 'string' && publishableKey.trim().length > 0
  };
}

export function hasCompleteSupabaseConfig(status) {
  return status.urlPresent && status.publishableKeyPresent;
}

export function formatSupabaseConfigDiagnostic(status) {
  return [
    `VITE_SUPABASE_URL present: ${status.urlPresent}`,
    `VITE_SUPABASE_PUBLISHABLE_KEY present: ${status.publishableKeyPresent}`
  ].join('\n');
}
