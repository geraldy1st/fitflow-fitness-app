import { useState } from 'react';
import { Cloud, LogIn, LogOut, UserPlus } from 'lucide-react';
import { t } from '../i18n.js';
import { isSupabaseConfigured, signIn, signInWithGoogle, signOut, signUp, supabaseConfigStatus } from '../services/supabase.js';

export default function AccountAccess({ session, onSession, locale = 'fr' }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true); setNotice(''); setError('');
    try {
      if (mode === 'signup') {
        const nextSession = await signUp(email, password);
        if (nextSession) {
          await onSession(nextSession);
          setNotice(t('Compte créé et connecté. Enregistre ton profil pour activer la synchronisation.', locale));
        } else {
          setNotice(t('Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.', locale));
        }
      } else {
        const nextSession = await signIn(email, password);
        await onSession(nextSession);
        setNotice(t('Connexion réussie. Ton profil en ligne est en cours de chargement.', locale));
      }
    } catch (caught) {
      setError(caught.message || t('Impossible de se connecter.', locale));
    } finally { setBusy(false); }
  };

  const leave = async () => {
    setBusy(true); setError(''); setNotice('');
    try { await signOut(session); await onSession(null); setNotice(t('Tu es déconnecté de FitFlow.', locale)); }
    catch (caught) { setError(caught.message); }
    finally { setBusy(false); }
  };

  return (
    <section className="form-section cloud-account-section">
      <h3><Cloud size={18} /> {t('Compte FitFlow', locale)}</h3>
      {!isSupabaseConfigured ? (
        <div className="cloud-setup-note">
          <strong>{t('Synchronisation cloud en attente', locale)}</strong>
          <p>{t('Ajoute les variables publiques Supabase dans les variables d’environnement Netlify, avec le scope Builds et les contextes de déploiement utilisés, pour activer les comptes et les profils partageables.', locale)}</p>
          <small>VITE_SUPABASE_URL · VITE_SUPABASE_PUBLISHABLE_KEY</small>
          <small className="cloud-config-diagnostic" role="status" aria-label="Diagnostic de configuration Supabase">
            VITE_SUPABASE_URL présente : {String(supabaseConfigStatus.urlPresent)} · VITE_SUPABASE_PUBLISHABLE_KEY présente : {String(supabaseConfigStatus.publishableKeyPresent)}
          </small>
          <p>{t('Ne partage jamais une clé secret ou service_role : seule la clé publishable est utilisée dans le navigateur.', locale)}</p>
        </div>
      ) : session ? (
        <div className="cloud-account-state">
          <div className="cloud-account-user">
            <span className="cloud-account-check"><Cloud size={17} /></span>
            <div><strong>{t('Compte connecté', locale)}</strong><small>{session.user?.email}</small></div>
          </div>
          <p>{t('Ton profil personnel est synchronisé avec ton compte. Tu contrôles séparément les informations visibles sur ton lien public.', locale)}</p>
          <button type="button" className="cloud-account-secondary" onClick={leave} disabled={busy}>
            <LogOut size={15} /> {t('Se déconnecter', locale)}
          </button>
        </div>
      ) : (
        <>
          <p className="profile-privacy-intro">{t('Un compte permet de retrouver ton profil personnel sur plusieurs appareils et d’activer un lien de profil public.', locale)}</p>
          <button type="button" className="fit-google-signin" onClick={() => { try { signInWithGoogle(); } catch (caught) { setError(caught.message || 'Connexion Google impossible.'); } }} disabled={busy}>
            <span className="fit-google-mark">G</span>
            Continuer avec Google
          </button>
          <div className="fit-auth-divider"><span>ou avec ton e-mail</span></div>
          <div className="cloud-account-tabs">
            <button type="button" className={mode === 'signin' ? 'active' : ''} onClick={() => {setMode('signin');setError('');setNotice('');}}><LogIn size={14}/>{t('Connexion',locale)}</button>
            <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => {setMode('signup');setError('');setNotice('');}}><UserPlus size={14}/>{t('Créer un compte',locale)}</button>
          </div>
          <form className="cloud-account-form" onSubmit={submit}>
            <label>{t('Adresse e-mail',locale)}
              <input type="email" autoComplete="email" required value={email} onChange={(e)=>setEmail(e.target.value)} />
            </label>
            <label>{t('Mot de passe',locale)}
              <input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength="8" required value={password} onChange={(e)=>setPassword(e.target.value)} />
            </label>
            <button type="submit" className="primary-btn wide" disabled={busy}>{busy ? t('Connexion en cours…',locale) : mode === 'signup' ? t('Créer mon compte',locale) : t('Me connecter',locale)}</button>
          </form>
        </>
      )}
      {notice && <p className="cloud-account-notice" role="status">{notice}</p>}
      {error && <p className="profile-photo-error" role="alert">{error}</p>}
    </section>
  );
}
