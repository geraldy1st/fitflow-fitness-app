import { useEffect, useState } from 'react';
import { Activity, ArrowLeft, Clock3, Dumbbell, Globe2, UserRound } from 'lucide-react';
import { fetchPublicProfile } from '../services/supabase.js';

export default function PublicProfileView({ username, onBack }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchPublicProfile(username)
      .then((data) => { if (!cancelled) setProfile(data); })
      .catch((caught) => { if (!cancelled) setError(caught.message || 'Impossible de charger ce profil.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [username]);

  const allowedHosts = {
    instagram: ['instagram.com', 'www.instagram.com'],
    tiktok: ['tiktok.com', 'www.tiktok.com'],
    youtube: ['youtube.com', 'www.youtube.com', 'youtu.be'],
    strava: ['strava.com', 'www.strava.com'],
    website: null
  };
  const socialLinks = profile?.show_social_links
    ? Object.entries(profile.social_links || {}).filter(([platform, value]) => {
        try {
          const url = new URL(value);
          return url.protocol === 'https:'
            && Object.prototype.hasOwnProperty.call(allowedHosts, platform)
            && (!allowedHosts[platform] || allowedHosts[platform].includes(url.hostname.toLowerCase()));
        } catch { return false; }
      })
    : [];
  const title = profile?.show_name && profile.display_name ? profile.display_name : `Athlète @${username}`;
  const avatarSrc = (() => {
    try {
      const url = new URL(profile?.avatar_url || '');
      return url.protocol === 'https:'
        && url.hostname === 'xtunenjcppxxfyzjuvyu.supabase.co'
        && url.pathname.startsWith('/storage/v1/object/public/profile-avatars/')
        ? url.href : '';
    } catch { return ''; }
  })();

  return (
    <main className="public-profile-shell">
      <header className="public-profile-topbar">
        <div className="brand"><div className="brand-mark"><Activity /></div><span>fit<span>flow</span></span></div>
        <button type="button" className="public-profile-back" onClick={onBack}><ArrowLeft size={16}/> Accueil FitFlow</button>
      </header>
      {loading ? <div className="public-profile-message">Chargement du profil…</div> : error ? (
        <div className="public-profile-message public-profile-error"><UserRound size={32}/><h1>Profil indisponible</h1><p>{error}</p></div>
      ) : (
        <article className="public-athlete-card">
          <div className="public-athlete-hero">
            {profile.show_photo && avatarSrc
              ? <img className="public-athlete-avatar" src={avatarSrc} alt="" />
              : <div className="public-athlete-avatar public-athlete-placeholder"><UserRound size={37}/></div>}
            <div className="public-athlete-identity">
              <span className="eyebrow">FITFLOW ATHLETE</span>
              <h1>{title}</h1>
              <small>@{profile.username}</small>
            </div>
            <span className="public-athlete-badge"><Globe2 size={13}/> Profil partagé</span>
          </div>
          {profile.show_bio && profile.bio && <p className="public-athlete-bio">{profile.bio}</p>}
          {profile.show_sports && profile.sports?.length > 0 && (
            <section className="public-athlete-section"><h2><Dumbbell size={17}/> Sports pratiqués</h2><div className="public-athlete-tags">{profile.sports.map((sport)=><span key={sport}>{sport}</span>)}</div></section>
          )}
          {profile.show_level && profile.level && (
            <section className="public-athlete-section"><h2><Activity size={17}/> Niveau sportif</h2><p>{({beginner:'Débutant',intermediate:'Intermédiaire',advanced:'Avancé'})[profile.level] || profile.level}</p></section>
          )}
          {(profile.show_sessions || profile.show_active_minutes || profile.show_streak) && (
            <section className="public-athlete-section"><h2>Activité</h2><div className="public-athlete-stats">
              {profile.show_sessions && <div><strong>{profile.sessions_count ?? 0}</strong><small>Séances</small></div>}
              {profile.show_active_minutes && <div><strong>{profile.active_minutes ?? 0}</strong><small>Minutes actives</small></div>}
              {profile.show_streak && <div><strong>{profile.active_streak ?? 0}</strong><small>Jours consécutifs</small></div>}
            </div></section>
          )}
          {socialLinks.length > 0 && <section className="public-athlete-section"><h2>Me retrouver</h2><div className="public-athlete-socials">{socialLinks.map(([platform,url])=><a key={platform} href={url} target="_blank" rel="noreferrer">{platform === 'website' ? 'Site web' : platform[0].toUpperCase()+platform.slice(1)} ↗</a>)}</div></section>}
        </article>
      )}
      <footer className="app-footer">FITFLOW <span>•</span> MOVE WITH PURPOSE</footer>
    </main>
  );
}
