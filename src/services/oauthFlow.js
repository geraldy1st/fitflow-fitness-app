export function getOAuthRedirectUrl(location) {
  return new URL(location.pathname || '/', location.origin).toString();
}

export function createGoogleAuthorizeUrl(supabaseUrl, redirectTo) {
  const url = new URL(`${supabaseUrl.replace(/\/$/, '')}/auth/v1/authorize`);
  url.searchParams.set('provider', 'google');
  url.searchParams.set('redirect_to', redirectTo);
  url.searchParams.set('prompt', 'select_account');
  return url.toString();
}

export function parseOAuthCallbackHash(hash) {
  const params = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (!accessToken || !refreshToken) return null;

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    token_type: params.get('token_type') || 'bearer',
    expires_in: Number(params.get('expires_in')) || 3600
  };
}

export async function restoreOAuthSession({ hash, clearCallback, fetchUser, persistSession }) {
  const tokens = parseOAuthCallbackHash(hash);
  if (!tokens) return null;

  clearCallback();
  const user = await fetchUser(tokens.access_token);
  return persistSession({ ...tokens, user });
}

export async function resolveActiveSession({
  configured,
  restoreCallback,
  readSession,
  now = () => Date.now(),
  refreshSession,
  persistSession,
  clearSession
}) {
  if (!configured) return null;

  const callbackSession = await restoreCallback();
  if (callbackSession) return callbackSession;

  const session = readSession();
  if (!session?.refresh_token) return null;
  if ((session.expires_at || 0) > Math.floor(now() / 1000) + 60) return session;

  try {
    return persistSession(await refreshSession(session.refresh_token));
  } catch {
    clearSession();
    return null;
  }
}
