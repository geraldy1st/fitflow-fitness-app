const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';
const SESSION_KEY = 'fitflow-auth-session';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

function getErrorMessage(payload, fallback) {
  return payload?.msg || payload?.message || payload?.error_description || payload?.error || fallback;
}

async function parseResponse(response) {
  const raw = await response.text();
  let payload = {};
  try { payload = raw ? JSON.parse(raw) : {}; } catch { payload = { message: raw }; }
  if (!response.ok) throw new Error(getErrorMessage(payload, `Supabase error (${response.status})`));
  return payload;
}

function persistSession(session) {
  if (!session?.access_token || !session?.refresh_token) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
  const normalized = {
    ...session,
    expires_at: session.expires_at || Math.floor(Date.now() / 1000) + (session.expires_in || 3600)
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(normalized));
  return normalized;
}

function readSession() {
  try {
    const value = localStorage.getItem(SESSION_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

async function authRequest(path, body, session = null) {
  if (!isSupabaseConfigured) throw new Error('Supabase n’est pas encore configuré dans cette version.');
  const headers = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' };
  if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: 'POST', headers, body: body ? JSON.stringify(body) : undefined
  });
  return parseResponse(response);
}

export async function signUp(email, password) {
  const emailRedirectTo = `${window.location.origin}${window.location.pathname}`;
  const data = await authRequest('signup', { email: email.trim(), password, options: { emailRedirectTo } });
  return data.access_token ? persistSession(data) : null;
}

export async function signIn(email, password) {
  const data = await authRequest('token?grant_type=password', { email: email.trim(), password });
  return persistSession(data);
}

export async function signOut(session) {
  if (session?.access_token && isSupabaseConfigured) {
    try { await authRequest('logout', null, session); } catch { /* Local sign-out must still complete. */ }
  }
  localStorage.removeItem(SESSION_KEY);
}

export function signInWithGoogle() {
  if (!isSupabaseConfigured) throw new Error('Supabase n’est pas encore configuré.');
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  const url = new URL(`${SUPABASE_URL}/auth/v1/authorize`);
  url.searchParams.set('provider', 'google');
  url.searchParams.set('redirect_to', redirectTo);
  url.searchParams.set('prompt', 'select_account');
  window.location.assign(url.toString());
}

async function restoreOAuthSessionFromUrl() {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (!accessToken || !refreshToken) return null;

  // Remove OAuth tokens from the address bar as soon as they have been read.
  window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${accessToken}` }
  });
  const user = await parseResponse(response);
  return persistSession({
    access_token: accessToken,
    refresh_token: refreshToken,
    token_type: params.get('token_type') || 'bearer',
    expires_in: Number(params.get('expires_in')) || 3600,
    user
  });
}

export async function getActiveSession() {
  if (!isSupabaseConfigured) return null;

  // Supabase's implicit OAuth flow returns access/refresh tokens in the URL hash.
  // Restore that session before rendering the welcome/login screen, otherwise a
  // successful Google redirect is mistaken for an unauthenticated visit.
  let oauthSession = null;
  try {
    oauthSession = await restoreOAuthSessionFromUrl();
  } catch {
    // Remove failed/expired OAuth credentials from the address bar and fall
    // back to a previously persisted session, if one is still valid.
    if (window.location.hash) {
      window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
    }
  }
  const session = oauthSession || readSession();
  if (!session?.refresh_token) return null;
  if ((session.expires_at || 0) > Math.floor(Date.now() / 1000) + 60) return session;
  try {
    const refreshed = await authRequest('token?grant_type=refresh_token', { refresh_token: session.refresh_token });
    return persistSession(refreshed);
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

async function restRequest(path, { method = 'GET', session = null, body, prefer } = {}) {
  if (!isSupabaseConfigured) throw new Error('Ajoute les variables Supabase publiques pour activer le partage.');
  const headers = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' };
  if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;
  if (prefer) headers.Prefer = prefer;
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body)
  });
  return parseResponse(response);
}

function safeSocialLinks(links = {}) {
  const hosts = {
    instagram: ['instagram.com', 'www.instagram.com'],
    tiktok: ['tiktok.com', 'www.tiktok.com'],
    youtube: ['youtube.com', 'www.youtube.com', 'youtu.be'],
    strava: ['strava.com', 'www.strava.com'],
    website: null
  };
  return Object.fromEntries(Object.entries(hosts).flatMap(([platform, allowedHosts]) => {
    const raw = String(links[platform] || '').trim();
    if (!raw) return [];
    try {
      const url = new URL(raw);
      if (url.protocol !== 'https:' || (allowedHosts && !allowedHosts.includes(url.hostname.toLowerCase()))) return [];
      return [[platform, url.toString()]];
    } catch { return []; }
  }));
}

function activeMinutes(history = []) {
  return Math.round(history.reduce((total, item) => {
    const start = Date.parse(item.startedAt || '');
    const end = Date.parse(item.completedAt || '');
    return total + (Number.isFinite(start) && Number.isFinite(end) && end > start ? (end - start) / 60000 : 0);
  }, 0));
}

function consecutiveStreak(history = []) {
  const activeDays = new Set(history.filter((item) => item.status === 'completed').map((item) => item.dateKey).filter(Boolean));
  if (!activeDays.size) return 0;
  let cursor = new Date();
  const todayKey = cursor.toLocaleDateString('en-CA');
  if (!activeDays.has(todayKey)) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (activeDays.has(cursor.toLocaleDateString('en-CA'))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

async function uploadPublicAvatar(session, dataUrl) {
  if (!dataUrl) return null;
  const blob = await (await fetch(dataUrl)).blob();
  const path = `${session.user.id}/avatar.jpg`;
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/profile-avatars/${path}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session.access_token}`,
      'Content-Type': 'image/jpeg',
      'x-upsert': 'true'
    },
    body: blob
  });
  await parseResponse(response);
  return `${SUPABASE_URL}/storage/v1/object/public/profile-avatars/${path}?v=${Date.now()}`;
}

async function removePublicAvatar(session) {
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/profile-avatars/${session.user.id}/avatar.jpg`, {
    method: 'DELETE',
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` }
  });
  if (!response.ok && response.status !== 404) await parseResponse(response);
}


export async function fetchCloudProfile(session, localProfile = null) {
  if (!session?.user?.id) return null;
  const id = encodeURIComponent(session.user.id);
  const rows = await restRequest(`user_profiles?id=eq.${id}&select=*`, { session });
  if (!rows.length) return null;
  const row = rows[0];
  const publicRows = await restRequest(`public_profiles?id=eq.${id}&select=username,avatar_url,show_photo`, { session });
  const publicInfo = publicRows[0] || {};
  const level = row.level || 'beginner';
  return {
    ...(localProfile || {}),
    name: row.display_name || '',
    age: row.age || 25,
    sex: row.sex || 'other',
    weight: row.weight_kg || 65,
    height: row.height_cm || 165,
    level,
    goal: row.goal || 'maintain',
    activity: row.activity || 'light',
    equipment: row.equipment || ['none'],
    language: row.language || 'fr',
    themeMode: row.theme_mode || 'system',
    bio: row.bio || '',
    sports: row.sports || [],
    socialLinks: row.social_links || {},
    profileVisibility: row.profile_visibility || 'private',
    visibilitySettings: row.visibility_settings || {},
    username: publicInfo.username || '',
    photoDataUrl: publicInfo.show_photo && publicInfo.avatar_url
      ? publicInfo.avatar_url
      : (localProfile?.photoDataUrl || ''),
    showSetCompleteButton: row.show_set_complete_button !== false,
    tabataWorkSeconds: row.tabata_work_seconds || 20,
    tabataRestSeconds: row.tabata_rest_seconds ?? 10,
    tabataSoundEnabled: row.tabata_sound_enabled !== false
  };
}

export async function saveCloudProfile(profile, session, workoutHistory = []) {
  if (!session?.user?.id) throw new Error('Connecte-toi à FitFlow pour enregistrer ton profil en ligne.');
  const userId = session.user.id;
  const visibility = { ...(profile.visibilitySettings || {}) };
  const shareable = profile.profileVisibility === 'shareable';
  const username = String(profile.username || '').trim().toLowerCase();
  if (shareable && !/^[a-z0-9][a-z0-9._-]{2,23}$/.test(username)) {
    throw new Error('Choisis un identifiant public de 3 à 24 caractères : lettres, chiffres, point, tiret ou tiret bas.');
  }

  const privateRow = {
    id: userId,
    display_name: profile.name || '',
    age: Number(profile.age) || null,
    sex: profile.sex || null,
    weight_kg: Number(profile.weight) || null,
    height_cm: Number(profile.height) || null,
    level: profile.level || null,
    goal: profile.goal || null,
    activity: profile.activity || null,
    equipment: profile.equipment || ['none'],
    language: profile.language || 'fr',
    theme_mode: ['light', 'dark', 'system'].includes(profile.themeMode) ? profile.themeMode : 'system',
    bio: String(profile.bio || '').slice(0, 180),
    sports: profile.sports || [],
    social_links: safeSocialLinks(profile.socialLinks),
    profile_visibility: shareable ? 'shareable' : 'private',
    visibility_settings: visibility,
    show_set_complete_button: profile.showSetCompleteButton !== false,
    tabata_work_seconds: Math.max(5, Math.min(300, Number(profile.tabataWorkSeconds) || 20)),
    tabata_rest_seconds: Math.max(0, Math.min(180, Number(profile.tabataRestSeconds ?? 10) || 0)),
    tabata_sound_enabled: profile.tabataSoundEnabled !== false,
    updated_at: new Date().toISOString()
  };
  await restRequest('user_profiles?on_conflict=id', {
    method: 'POST', session, body: privateRow, prefer: 'resolution=merge-duplicates,return=minimal'
  });

  let avatarUrl = null;
  if (shareable && visibility.photo && profile.photoDataUrl) {
    avatarUrl = await uploadPublicAvatar(session, profile.photoDataUrl);
  } else {
    await removePublicAvatar(session);
  }

  const socialLinks = shareable && visibility.socialLinks ? safeSocialLinks(profile.socialLinks) : {};
  const publicRow = {
    id: userId,
    username: username || `athlete-${userId.slice(0, 8)}`,
    is_shareable: shareable,
    show_photo: Boolean(shareable && visibility.photo && avatarUrl),
    avatar_url: shareable && visibility.photo ? avatarUrl : null,
    show_name: Boolean(shareable && visibility.name),
    display_name: shareable && visibility.name ? (profile.name || null) : null,
    show_bio: Boolean(shareable && visibility.bio && profile.bio),
    bio: shareable && visibility.bio ? (profile.bio || null) : null,
    show_sports: Boolean(shareable && visibility.sports && profile.sports?.length),
    sports: shareable && visibility.sports ? (profile.sports || []) : [],
    show_level: Boolean(shareable && visibility.level && profile.level),
    level: shareable && visibility.level ? (profile.level || null) : null,
    show_social_links: Boolean(shareable && visibility.socialLinks && Object.keys(socialLinks).length),
    social_links: socialLinks,
    show_sessions: Boolean(shareable && visibility.sessions),
    sessions_count: shareable && visibility.sessions ? workoutHistory.filter((item) => item.status === 'completed').length : null,
    show_active_minutes: Boolean(shareable && visibility.activeMinutes),
    active_minutes: shareable && visibility.activeMinutes ? activeMinutes(workoutHistory) : null,
    show_streak: Boolean(shareable && visibility.streak),
    active_streak: shareable && visibility.streak ? consecutiveStreak(workoutHistory) : null,
    updated_at: new Date().toISOString()
  };
  await restRequest('public_profiles?on_conflict=id', {
    method: 'POST', session, body: publicRow, prefer: 'resolution=merge-duplicates,return=minimal'
  });
  return { username: publicRow.username, shareUrl: shareable ? `${window.location.origin}${window.location.pathname}?profile=${encodeURIComponent(username)}` : null };
}

export async function fetchPublicProfile(username) {
  const safeUsername = String(username || '').trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(safeUsername)) throw new Error('Identifiant de profil invalide.');
  const rows = await restRequest(`public_profiles?username=eq.${encodeURIComponent(safeUsername)}&is_shareable=eq.true&select=*`);
  if (!rows.length) throw new Error('Ce profil est privé ou n’existe pas.');
  return rows[0];
}
