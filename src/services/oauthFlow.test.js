import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getOAuthRedirectUrl,
  createGoogleAuthorizeUrl,
  parseOAuthCallbackHash,
  resolveActiveSession,
  restoreOAuthSession
} from './oauthFlow.js';

test('OAuth redirects back to the current deployment origin and path', () => {
  assert.equal(
    getOAuthRedirectUrl({ origin: 'https://fitflow99.netlify.app', pathname: '/' }),
    'https://fitflow99.netlify.app/'
  );
  assert.equal(
    getOAuthRedirectUrl({ origin: 'https://geraldy1st.github.io', pathname: '/fitflow-fitness-app/' }),
    'https://geraldy1st.github.io/fitflow-fitness-app/'
  );
});

test('Google authorize URL uses the Supabase callback and the active app redirect', () => {
  const authorize = new URL(createGoogleAuthorizeUrl(
    'https://project-ref.supabase.co/',
    'https://fitflow99.netlify.app/'
  ));
  assert.equal(authorize.origin, 'https://project-ref.supabase.co');
  assert.equal(authorize.pathname, '/auth/v1/authorize');
  assert.equal(authorize.searchParams.get('provider'), 'google');
  assert.equal(authorize.searchParams.get('redirect_to'), 'https://fitflow99.netlify.app/');
  assert.equal(authorize.searchParams.get('prompt'), 'select_account');
});

test('callback hash parser requires both tokens and reads expiry metadata', () => {
  assert.equal(parseOAuthCallbackHash('#error=access_denied'), null);
  assert.deepEqual(parseOAuthCallbackHash('#access_token=a&refresh_token=r&expires_in=1800'), {
    access_token: 'a',
    refresh_token: 'r',
    token_type: 'bearer',
    expires_in: 1800
  });
});

test('OAuth callback clears credentials from the URL and persists the authenticated user', async () => {
  const calls = [];
  const session = await restoreOAuthSession({
    hash: '#access_token=access&refresh_token=refresh&expires_in=600',
    clearCallback: () => calls.push('clear'),
    fetchUser: async (token) => { calls.push(`user:${token}`); return { id: 'user-1' }; },
    persistSession: (value) => { calls.push('persist'); return value; }
  });

  assert.deepEqual(calls, ['clear', 'user:access', 'persist']);
  assert.equal(session.user.id, 'user-1');
  assert.equal(session.refresh_token, 'refresh');
});

test('an unexpired stored session is recognized without refreshing', async () => {
  const existing = { access_token: 'access', refresh_token: 'refresh', expires_at: 2000, user: { id: 'user-1' } };
  const session = await resolveActiveSession({
    configured: true,
    restoreCallback: async () => null,
    readSession: () => existing,
    now: () => 1_000_000,
    refreshSession: async () => assert.fail('should not refresh an active session'),
    persistSession: (value) => value,
    clearSession: () => assert.fail('should not clear an active session')
  });
  assert.equal(session, existing);
});

test('missing configuration and missing session remain signed out', async () => {
  let restored = false;
  const deps = {
    configured: false,
    restoreCallback: async () => { restored = true; return null; },
    readSession: () => null,
    refreshSession: async () => null,
    persistSession: (value) => value,
    clearSession: () => {}
  };
  assert.equal(await resolveActiveSession(deps), null);
  assert.equal(restored, false);

  assert.equal(await resolveActiveSession({ ...deps, configured: true }), null);
});

test('an expired stored session is refreshed, and invalid refresh tokens are cleared', async () => {
  const stored = { refresh_token: 'old-refresh', expires_at: 0 };
  const refreshed = { access_token: 'new-access', refresh_token: 'new-refresh' };
  let cleared = false;
  const active = await resolveActiveSession({
    configured: true,
    restoreCallback: async () => null,
    readSession: () => stored,
    now: () => 1_000_000,
    refreshSession: async (token) => { assert.equal(token, 'old-refresh'); return refreshed; },
    persistSession: (value) => value,
    clearSession: () => { cleared = true; }
  });
  assert.equal(active, refreshed);
  assert.equal(cleared, false);

  const signedOut = await resolveActiveSession({
    configured: true,
    restoreCallback: async () => null,
    readSession: () => stored,
    now: () => 1_000_000,
    refreshSession: async () => { throw new Error('invalid refresh token'); },
    persistSession: (value) => value,
    clearSession: () => { cleared = true; }
  });
  assert.equal(signedOut, null);
  assert.equal(cleared, true);
});
