import { useEffect, useRef, useState } from 'react';
import { Activity, Camera, Check, Dumbbell, Globe2, Ruler, Target, Trash2, UserRound, Weight } from 'lucide-react';
import { t } from '../i18n.js';

const equipmentOptions = [
  { id: 'none', label: 'Sans matériel' },
  { id: 'dumbbells', label: 'Haltères' },
  { id: 'bands', label: 'Élastiques' },
  { id: 'pullup-bar', label: 'Barre de traction' },
  { id: 'gym', label: 'Salle complète' }
];

const goalOptions = [
  { id: 'loss', label: 'Perte de poids', desc: 'Progression douce et durable' },
  { id: 'gain', label: 'Prise de muscle', desc: 'Force et développement musculaire' },
  { id: 'maintain', label: 'Maintien & forme', desc: 'Équilibre et forme générale' },
  { id: 'endurance', label: 'Endurance', desc: 'Cardio et capacité physique' }
];


async function compressProfilePhoto(file) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('Cette image ne peut pas être ouverte.'));
      image.src = objectUrl;
    });
    const size = 480;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Impossible de préparer cette photo sur cet appareil.');
    const scale = Math.max(size / image.width, size / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

const defaultProfile = {
  name: '',
  age: 25,
  sex: 'female',
  weight: 65,
  height: 165,
  level: 'beginner',
  goal: 'maintain',
  activity: 'light',
  equipment: ['none'],
  language: 'fr',
  themeMode: 'system',
  showSetCompleteButton: true,
  tabataWorkSeconds: 20,
  tabataRestSeconds: 10,
  tabataSoundEnabled: true,
  bio: '',
  username: '',
  sports: [],
  socialLinks: { instagram: '', tiktok: '', youtube: '', strava: '', website: '' },
  profileVisibility: 'private',
  visibilitySettings: {
    photo: false, name: false, bio: false, sports: false, level: false,
    socialLinks: false, sessions: false, activeMinutes: false, streak: false
  }
};

export default function ProfileSetup({ initialProfile, onSave, locale = 'fr' }) {
  const [profile, setProfile] = useState({ ...defaultProfile, ...(initialProfile || {}) });
  const [photoError, setPhotoError] = useState('');
  const photoInputRef = useRef(null);
  const language = profile.language || locale;
  const update = (key, value) => setProfile((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const applyTheme = () => {
      const mode = ['light', 'dark', 'system'].includes(profile.themeMode) ? profile.themeMode : 'system';
      const resolved = mode === 'system' ? (media.matches ? 'light' : 'dark') : mode;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
    };
    applyTheme();
    media.addEventListener?.('change', applyTheme);
    return () => media.removeEventListener?.('change', applyTheme);
  }, [profile.themeMode]);
  const toggleSport = (sport) => setProfile((current) => ({
    ...current,
    sports: (current.sports || []).includes(sport)
      ? current.sports.filter((item) => item !== sport)
      : [...(current.sports || []), sport]
  }));
  const toggleVisibility = (field) => setProfile((current) => ({
    ...current,
    visibilitySettings: { ...defaultProfile.visibilitySettings, ...(current.visibilitySettings || {}), [field]: !(current.visibilitySettings || {})[field] }
  }));

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError(t('Choisis un fichier image.', language));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError(t('La photo doit faire 10 Mo maximum.', language));
      return;
    }
    try {
      const photoDataUrl = await compressProfilePhoto(file);
      update('photoDataUrl', photoDataUrl);
      setPhotoError('');
    } catch (error) {
      setPhotoError(t(error?.message || 'Impossible de préparer cette photo sur cet appareil.', language));
    }
  };

  const toggleEquipment = (id) => {
    const current = profile.equipment || [];
    if (id === 'none') {
      update('equipment', current.includes('none') ? [] : ['none']);
      return;
    }
    const next = current.filter((item) => item !== 'none');
    update('equipment', next.includes(id) ? next.filter((item) => item !== id) : [...next, id]);
  };

  const submit = (event) => {
    event.preventDefault();
    onSave({
      ...profile,
      age: Number(profile.age),
      weight: Number(profile.weight),
      height: Number(profile.height),
      equipment: profile.equipment?.length ? profile.equipment : ['none'],
      language: profile.language || 'fr',
      themeMode: ['light', 'dark', 'system'].includes(profile.themeMode) ? profile.themeMode : 'system',
      bio: String(profile.bio || '').trim().slice(0, 180),
      sports: Array.isArray(profile.sports) ? profile.sports : [],
      socialLinks: Object.fromEntries(Object.entries({ ...defaultProfile.socialLinks, ...(profile.socialLinks || {}) }).map(([key, value]) => [key, String(value || '').trim()])),
      profileVisibility: profile.profileVisibility === 'shareable' ? 'shareable' : 'private',
      visibilitySettings: { ...defaultProfile.visibilitySettings, ...(profile.visibilitySettings || {}) },
      showSetCompleteButton: profile.showSetCompleteButton !== false,
      tabataWorkSeconds: Math.max(5, Math.min(300, Number(profile.tabataWorkSeconds) || 20)),
      tabataRestSeconds: Math.max(0, Math.min(180, Number(profile.tabataRestSeconds ?? 10) || 0))
    });
  };

  return (
    <div className="setup-wrap" lang={language}>
      <form className="setup-card" onSubmit={submit}>
        <div className="eyebrow">{t('PERSONNALISATION', language)}</div>
        <h1>{t('Construisons ton', language)}<br /><span>{t('plan de départ.', language)}</span></h1>
        <p className="muted">{t('Quelques informations pour adapter tes séances et tes recommandations.', language)}</p>

        <section className="form-section profile-photo-section">
          <h3><UserRound size={18} /> {t('Photo de profil', language)}</h3>
          <div className="profile-photo-editor">
            <div className="profile-photo-preview">
              {profile.photoDataUrl
                ? <img src={profile.photoDataUrl} alt={t('Photo de profil', language)} />
                : <span>{(profile.name || 'U').trim().slice(0, 1).toUpperCase()}</span>}
            </div>
            <div className="profile-photo-copy">
              <strong>{profile.photoDataUrl ? t('Ta photo de profil', language) : t('Ajoute une photo', language)}</strong>
              <div className="profile-photo-actions">
                <button type="button" className="profile-photo-choose" onClick={() => photoInputRef.current?.click()}>
                  <Camera size={15} /> {t('Choisir une photo', language)}
                </button>
                {profile.photoDataUrl && (
                  <button type="button" className="profile-photo-remove" onClick={() => { update('photoDataUrl', ''); setPhotoError(''); }}>
                    <Trash2 size={14} /> {t('Supprimer la photo', language)}
                  </button>
                )}
              </div>
              <small>{t('Photo carrée recadrée automatiquement · 10 Mo maximum · conservée sur cet appareil.', language)}</small>
              {photoError && <p className="profile-photo-error" role="alert">{photoError}</p>}
            </div>
            <input ref={photoInputRef} className="profile-photo-input" type="file" accept="image/*" onChange={handlePhotoChange} />
          </div>
        </section>

        <section className="form-section">
          <h3><UserRound size={18} /> {t('Profil', language)}</h3>
          <div className="form-grid">
            <label>{t('Prénom ou pseudo', language)}
              <input value={profile.name || ''} onChange={(e) => update('name', e.target.value)} placeholder={t('Comment t’appeler ?', language)} maxLength="40" />
            </label>
            <label>{t('Âge', language)}
              <input type="number" min="16" max="100" required value={profile.age} onChange={(e) => update('age', e.target.value)} />
            </label>
            <label>{t("Sexe utilisé pour l'estimation BMR", language)}
              <select value={profile.sex} onChange={(e) => update('sex', e.target.value)}>
                <option value="female">{t('Femme', language)}</option>
                <option value="male">{t('Homme', language)}</option>
                <option value="other">{t('Autre / non spécifié', language)}</option>
              </select>
            </label>
            <label><Weight size={14} /> {t('Poids (kg)', language)}
              <input type="number" min="30" max="300" required value={profile.weight} onChange={(e) => update('weight', e.target.value)} />
            </label>
            <label><Ruler size={14} /> {t('Taille (cm)', language)}
              <input type="number" min="100" max="240" required value={profile.height} onChange={(e) => update('height', e.target.value)} />
            </label>
            <label><Activity size={14} /> {t('Niveau', language)}
              <select value={profile.level} onChange={(e) => update('level', e.target.value)}>
                <option value="beginner">{t('Débutant', language)}</option>
                <option value="intermediate">{t('Intermédiaire', language)}</option>
                <option value="advanced">{t('Avancé', language)}</option>
              </select>
            </label>
          </div>
        </section>

        <section className="form-section profile-public-section">
          <h3><UserRound size={18} /> {t('Profil sportif', language)}</h3>
          <label className="profile-field-label">{t('Identifiant public', language)}
            <input type="text" autoComplete="nickname" value={profile.username || ''} onChange={(e) => update('username', e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 24))} minLength={3} maxLength={24} pattern="[a-z0-9][a-z0-9._-]{2,23}" required={profile.profileVisibility === 'shareable'} placeholder="alex.fit" />
            <small>{t('3 à 24 caractères : lettres minuscules, chiffres, point, tiret ou tiret bas. Utilisé dans ton lien public.', language)}</small>
          </label>
          <label className="profile-field-label">{t('Biographie', language)}
            <textarea value={profile.bio || ''} onChange={(e) => update('bio', e.target.value.slice(0, 180))} maxLength={180} rows={3} placeholder={t('Présente-toi en quelques mots…', language)} />
            <small className="profile-char-count">{(profile.bio || '').length}/180</small>
          </label>
          <div className="profile-sport-choices">
            <span className="profile-field-caption">{t('Sports pratiqués', language)}</span>
            <div className="equipment-grid">
              {['Musculation', 'Course à pied', 'Fitness', 'Yoga', 'Cyclisme'].map((sport) => (
                <button type="button" key={sport} className={'equip-option ' + ((profile.sports || []).includes(sport) ? 'selected' : '')} onClick={() => toggleSport(sport)}>
                  {(profile.sports || []).includes(sport) && <Check size={14} />} {t(sport, language)}
                </button>
              ))}
            </div>
          </div>
          <div className="profile-social-grid">
            <span className="profile-field-caption">{t('Réseaux sociaux et liens', language)}</span>
            {[
              ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'],
              ['strava', 'Strava'], ['website', t('Site web', language)]
            ].map(([key, label]) => (
              <label key={key}>{label}
                <input type="url" inputMode="url" placeholder={key === 'website' ? 'https://monsite.fr' : `https://${key}.com/…`}
                  value={(profile.socialLinks || {})[key] || ''}
                  onChange={(e) => update('socialLinks', { ...(profile.socialLinks || {}), [key]: e.target.value })} />
              </label>
            ))}
          </div>
        </section>

        <section className="form-section profile-privacy-section">
          <h3><Globe2 size={18} /> {t('Confidentialité du profil', language)}</h3>
          <p className="profile-privacy-intro">{t('Ton profil est privé par défaut. Choisis les informations qui pourront être affichées lorsque tu activeras le partage.', language)}</p>
          <div className="profile-visibility-mode">
            <button type="button" className={profile.profileVisibility !== 'shareable' ? 'selected' : ''} onClick={() => update('profileVisibility', 'private')}>
              <UserRound size={17} /><strong>{t('Privé', language)}</strong><small>{t('Visible uniquement par toi', language)}</small>
            </button>
            <button type="button" className={profile.profileVisibility === 'shareable' ? 'selected' : ''} onClick={() => update('profileVisibility', 'shareable')}>
              <Globe2 size={17} /><strong>{t('Partageable', language)}</strong><small>{t('Partager certaines informations', language)}</small>
            </button>
          </div>
          <span className="profile-field-caption">{t('Informations autorisées au partage', language)}</span>
          <div className="profile-visibility-list">
            {[
              ['photo', t('Photo de profil', language)],
              ['name', t('Nom ou pseudonyme', language)],
              ['bio', t('Biographie', language)],
              ['sports', t('Sports pratiqués', language)],
              ['level', t('Niveau sportif', language)],
              ['socialLinks', t('Réseaux sociaux', language)],
              ['sessions', t('Nombre de séances', language)],
              ['activeMinutes', t('Temps d’activité', language)],
              ['streak', t('Série de jours actifs', language)]
            ].map(([key, label]) => (
              <label className="profile-visibility-row" key={key}>
                <span>{label}</span>
                <input type="checkbox" checked={Boolean(profile.visibilitySettings?.[key])} onChange={() => toggleVisibility(key)} disabled={profile.profileVisibility !== 'shareable'} />
              </label>
            ))}
          </div>
          <p className="profile-privacy-note">{t('Les données personnelles (email, âge, poids et taille) restent privées. Le partage public nécessite un compte FitFlow connecté. Les champs privés ne sont jamais publiés.', language)}</p>
        </section>

        <section className="form-section">
          <h3><Globe2 size={18} /> {t('Apparence', language)}</h3>
          <label className="theme-mode-label">
            {t('Mode d’affichage', language)}
            <select value={profile.themeMode || 'system'} onChange={(e) => update('themeMode', e.target.value)}>
              <option value="light">{t('Jour', language)}</option>
              <option value="dark">{t('Nuit', language)}</option>
              <option value="system">{t('Système', language)}</option>
            </select>
            <small>{t('Le mode Système suit automatiquement le thème de ton appareil.', language)}</small>
          </label>
        </section>

        <section className="form-section">
          <h3><Globe2 size={18} /> {t('Langue de l’application', language)}</h3>
          <select value={language} onChange={(e) => update('language', e.target.value)}>
            <option value="fr">{t('Français', language)}</option>
            <option value="en">{t('Anglais', language)}</option>
            <option value="es">{t('Espagnol', language)}</option>
          </select>
        </section>

        <section className="form-section">
          <h3><Target size={18} /> {t('Objectif principal', language)}</h3>
          <div className="goal-grid">
            {goalOptions.map((goal) => (
              <button type="button" key={goal.id} className={'goal-option ' + (profile.goal === goal.id ? 'selected' : '')} onClick={() => update('goal', goal.id)}>
                <strong>{t(goal.label, language)}</strong><small>{t(goal.desc, language)}</small>
                {profile.goal === goal.id && <Check size={17} />}
              </button>
            ))}
          </div>
        </section>

        <section className="form-section">
          <h3><Dumbbell size={18} /> {t('Matériel disponible', language)}</h3>
          <div className="equipment-grid">
            {equipmentOptions.map((item) => (
              <button type="button" key={item.id} className={'equip-option ' + (profile.equipment?.includes(item.id) ? 'selected' : '')} onClick={() => toggleEquipment(item.id)}>
                {profile.equipment?.includes(item.id) && <Check size={15} />} {t(item.label, language)}
              </button>
            ))}
          </div>
        </section>

        <section className="form-section">
          <h3><Activity size={18} /> {t('Activité quotidienne', language)}</h3>
          <select value={profile.activity} onChange={(e) => update('activity', e.target.value)}>
            <option value="sedentary">{t('Sédentaire', language)}</option>
            <option value="light">{t('Légèrement actif', language)}</option>
            <option value="moderate">{t('Modérément actif', language)}</option>
            <option value="active">{t('Très actif', language)}</option>
          </select>
        </section>

        <button className="primary-btn wide" type="submit">{t(initialProfile ? 'Enregistrer mon profil' : 'Créer mon profil', language)} <span>→</span></button>
        <p className="fineprint">{t('Estimations générales, non médicales. Elles ne remplacent pas les conseils d’un professionnel.', language)}</p>
      </form>
    </div>
  );
}
