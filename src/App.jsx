import { useEffect, useMemo, useState } from 'react';
import {
  Activity, Apple, ArrowUpRight, BarChart3, Dumbbell, Flame, RefreshCw,
  Home, Settings, User, Camera, Trash2, CalendarDays, Bell, ChevronDown, Clock3, CheckCircle2, BookOpen
} from 'lucide-react';
import exercises from './data/exercises.json';
import meals from './data/meals.json';
import ProfileSetup from './components/ProfileSetup.jsx';
import WorkoutLibrary from './components/WorkoutLibrary.jsx';
import WorkoutPlayer from './components/WorkoutPlayer.jsx';
import MealScanner from './components/MealScanner.jsx';
import WeeklyAgenda, { getDateKey } from './components/WeeklyAgenda.jsx';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { calculateNutritionTargets } from './utils/calculations.js';
import { generateWorkout } from './services/workoutService.js';
import { localizeExercise, localizeMeal, localeTag, t } from './i18n.js';
import AccountAccess from './components/AccountAccess.jsx';
import PublicProfileView from './components/PublicProfileView.jsx';
import { fetchCloudProfile, getActiveSession, saveCloudProfile } from './services/supabase.js';

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}


function getWeekStartKey(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return getLocalDateKey(start);
}

function getWeekEndKey(date = new Date()) {
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  end.setDate(end.getDate() - ((end.getDay() + 6) % 7) + 6);
  return getLocalDateKey(end);
}

const navItems = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'workout', label: 'Séance', icon: Dumbbell },
  { id: 'nutrition', label: 'Nutrition', icon: Apple },
  { id: 'profile', label: 'Profil', icon: User }
];

export default function App() {
  const [profile, setProfile] = useLocalStorage('fitflow-profile', null);
  const [authSession, setAuthSession] = useState(null);
  const [guestMode, setGuestMode] = useState(() => localStorage.getItem('fitflow-guest-mode') === 'true');
  const [showWelcomeSetup, setShowWelcomeSetup] = useState(false);
  const [cloudNotice, setCloudNotice] = useState('');
  const [cloudShareUrl, setCloudShareUrl] = useState('');
  const [cloudError, setCloudError] = useState('');
  const [cloudReady, setCloudReady] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const sharedUsername = new URLSearchParams(window.location.search).get('profile');
  const locale = profile?.language || 'fr';
  const [page, setPage] = useState('home');
  const [workout, setWorkout] = useState(null);
  const [workoutMeta, setWorkoutMeta] = useState(null);
  const [mealOffset, setMealOffset] = useState(0);
  const [completed, setCompleted] = useLocalStorage('fitflow-completed', 0);
  const [mealLog, setMealLog] = useLocalStorage('fitflow-meal-log', []);
  const [showMealScanner, setShowMealScanner] = useState(false);
  const [plannedItems, setPlannedItems] = useLocalStorage('fitflow-planned-items', []);
  const [workoutHistory, setWorkoutHistory] = useLocalStorage('fitflow-workout-history', []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const applyTheme = () => {
      const mode = ['light', 'dark', 'system'].includes(profile?.themeMode) ? profile.themeMode : 'system';
      const resolved = mode === 'system' ? (media.matches ? 'light' : 'dark') : mode;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
    };
    applyTheme();
    media.addEventListener?.('change', applyTheme);
    return () => media.removeEventListener?.('change', applyTheme);
  }, [profile?.themeMode]);

  useEffect(() => {
    let active = true;
    getActiveSession().then((session) => { if (active) { setAuthSession(session); setAuthChecked(true); } }).catch(() => { if (active) setAuthChecked(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!authSession) {
      setCloudReady(false);
      return;
    }
    let active = true;
    fetchCloudProfile(authSession, profile)
      .then(async (remoteProfile) => {
        if (!active) return;
        if (remoteProfile) setProfile(remoteProfile);
        if (active) setCloudReady(true);
      })
      .catch((error) => {
        if (!active) return;
        setCloudError(error.message || 'La synchronisation du profil a échoué.');
        setCloudReady(true);
      });
    return () => { active = false; };
    // Load the cloud profile first, so an existing account is never overwritten by stale local data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authSession]);

  useEffect(() => {
    if (!authSession || !cloudReady || !profile) return;
    let active = true;
    saveCloudProfile(profile, authSession, workoutHistory)
      .then((result) => {
        if (!active) return;
        setCloudError('');
        setCloudShareUrl(result.shareUrl || '');
        setCloudNotice(result.shareUrl ? 'Profil synchronisé. Ton lien de partage est prêt.' : 'Profil synchronisé. Il reste privé.');
      })
      .catch((error) => {
        if (!active) return;
        setCloudError(error.message || 'La synchronisation du profil a échoué.');
        setCloudNotice('');
        setCloudShareUrl('');
      });
    return () => { active = false; };
  }, [authSession, cloudReady, profile, workoutHistory]);
  const todayKey = getDateKey();
  const weekStartKey = getWeekStartKey();
  const weekEndKey = getWeekEndKey();
  const todaysMeals = mealLog.filter((meal) => meal.dateKey === todayKey);
  const weeklyWorkouts = workoutHistory.filter((item) => item.dateKey >= weekStartKey && item.dateKey <= weekEndKey);
  const weeklyPlannedWorkouts = plannedItems.filter((item) => item.type === 'workout' && item.dateKey >= weekStartKey && item.dateKey <= weekEndKey);
  const weeklyPlannedIds = new Set(weeklyPlannedWorkouts.map((item) => item.id));
  const weeklyCompletedCount = weeklyWorkouts.filter((item) => item.status === 'completed' && weeklyPlannedIds.has(item.plannedItemId)).length;
  const weeklyPartialCount = weeklyWorkouts.filter((item) => item.status === 'partial' && weeklyPlannedIds.has(item.plannedItemId)).length;
  const weeklyActiveMinutes = Math.round(weeklyWorkouts.reduce((total, item) => {
    const start = Date.parse(item.startedAt || '');
    const end = Date.parse(item.completedAt || '');
    return total + (Number.isFinite(start) && Number.isFinite(end) && end > start ? (end - start) / 60000 : 0);
  }, 0));
  const weeklyProgress = weeklyPlannedWorkouts.length
    ? Math.min(100, Math.round((weeklyCompletedCount / weeklyPlannedWorkouts.length) * 100))
    : 0;
  const weeklyRemaining = Math.max(0, weeklyPlannedWorkouts.length - weeklyCompletedCount);
  const consumed = todaysMeals.reduce((total, meal) => ({
    calories: total.calories + (Number(meal.totals?.calories) || 0),
    protein: total.protein + (Number(meal.totals?.protein) || 0),
    carbs: total.carbs + (Number(meal.totals?.carbs) || 0),
    fat: total.fat + (Number(meal.totals?.fat) || 0)
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  const targets = useMemo(
    () => profile ? calculateNutritionTargets(profile) : null,
    [profile]
  );

  const handleProfileSave = async (nextProfile) => {
    setProfile(nextProfile);
    setCloudNotice('');
    setCloudShareUrl('');
    setCloudError('');
  };

  const handleSessionChange = async (nextSession) => {
    setCloudReady(false);
    setCloudError('');
    setCloudNotice('');
    setCloudShareUrl('');
    setAuthSession(nextSession);
    if (nextSession) { setGuestMode(false); localStorage.removeItem('fitflow-guest-mode'); }
  };

  const confirmScannedMeal = (meal) => {
    setMealLog((current) => [...current, { ...meal, dateKey: getDateKey() }]);
    setShowMealScanner(false);
  };

  const generate = (mode) => {
    const routine = generateWorkout(profile, mode);
    if (routine.length) {
      setWorkoutMeta({ dateKey: getDateKey(), title: t(mode === 'home' ? 'Séance à la maison' : 'Séance avec matériel', locale), originPage: page });
      setWorkout(routine);
    }
  };

  const startPlannedWorkout = (item) => {
    if (!item.exercises?.length) return;
    setWorkoutMeta({ ...item, originPage: 'agenda' });
    setWorkout(item.exercises);
  };

  const closeWorkout = () => {
    const originPage = workoutMeta?.originPage || 'home';
    setWorkout(null);
    setWorkoutMeta(null);
    setPage(originPage);
  };

  const finishWorkout = (session) => {
    const entry = {
      id: `session-${Date.now()}`,
      dateKey: workoutMeta?.dateKey || getDateKey(),
      plannedItemId: workoutMeta?.id || null,
      title: workoutMeta?.title || t('Séance libre', locale),
      startedAt: session.startedAt,
      completedAt: new Date().toISOString(),
      status: session.allDone ? 'completed' : 'partial',
      totalSets: session.totalSets,
      completedSets: session.doneSets,
      exercises: session.exercises
    };
    setWorkoutHistory((current) => [...current, entry]);
    if (session.allDone) setCompleted((value) => value + 1);
    closeWorkout();
  };

  const savePlannedItem = (item) => {
    setPlannedItems((current) => {
      const exists = current.some((entry) => entry.id === item.id);
      return exists ? current.map((entry) => entry.id === item.id ? item : entry) : [...current, item];
    });
  };

  const deletePlannedItem = (id) => setPlannedItems((current) => current.filter((item) => item.id !== id));
  const addPlannedItems = (items) => setPlannedItems((current) => [...current, ...items]);

  const consumePlannedMeal = (item) => {
    const entry = {
      id: `meal-plan-${Date.now()}`,
      agendaPlanId: item.id,
      name: item.title,
      type: item.mealType || 'Repas',
      dateKey: item.dateKey,
      createdAt: new Date().toISOString(),
      items: [{ name: item.title, quantityGrams: null }],
      totals: {
        calories: Number(item.kcal) || 0,
        protein: Number(item.protein) || 0,
        carbs: Number(item.carbs) || 0,
        fat: Number(item.fat) || 0
      }
    };
    setMealLog((current) => [...current, entry]);
  };

  if (sharedUsername) {
    return <PublicProfileView username={sharedUsername} onBack={() => {
      window.history.replaceState({}, '', window.location.pathname);
      setPage('home');
    }} />;
  }
  if (!authChecked) return <div className="fit-auth-loading">FitFlow<span>.</span></div>;
  if (!authSession && !guestMode && !showWelcomeSetup) return (
    <div className="fit-welcome-screen">
      <div className="fit-welcome-card">
        <div className="fit-welcome-brand"><span className="fit-welcome-mark">F</span> Fit<span>Flow</span></div>
        <div className="fit-welcome-hero"><div className="fit-welcome-orbit">FITNESS <b>·</b> NUTRITION <b>·</b> PROGRESSION</div><h1>Transforme tes objectifs<br/><em>en résultats.</em></h1><p>Ton entraînement. Ta progression. Ton rythme.</p><div className="fit-welcome-glow"/></div>
        <button className="fit-welcome-primary" onClick={() => setShowWelcomeSetup(true)}>Créer mon profil <ArrowUpRight size={18}/></button>
        <div className="fit-welcome-auth"><AccountAccess session={authSession} onSession={handleSessionChange} locale={locale}/></div>
        <button className="fit-welcome-guest" onClick={() => {setGuestMode(true);localStorage.setItem('fitflow-guest-mode','true');setShowWelcomeSetup(!profile);}}>Continuer en invité <ArrowUpRight size={16}/></button>
        <small>Sans compte · Accès à l’entraînement · Nutrition limitée</small>
      </div>
    </div>
  );
  if (!profile) return (
    <div className="setup-wrap setup-first-run">
      <div className="setup-first-run-inner">
        <button className="fit-welcome-back" onClick={() => setShowWelcomeSetup(false)}>← Retour à l’accueil</button>
        <ProfileSetup locale={locale} onSave={setProfile} />
      </div>
    </div>
  );
  if (workout) {
    return (
      <WorkoutPlayer
        workout={workout}
        profile={profile}
        onUpdateProfile={setProfile}
        locale={locale}
        onClose={closeWorkout}
        onFinish={finishWorkout}
      />
    );
  }

  return (
    <div className="app-shell" lang={locale}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Activity /></div>
          <span>fit<span>flow</span></span>
        </div>
        <nav>
          {navItems.map((item) => (
            <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => setPage(item.id)}>
              <item.icon size={19} /><span>{t(item.label, locale)}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <Flame /><strong>{t('Reste régulier.', locale)}</strong>
            <p>{t('Les petites habitudes font les grands changements.', locale)}</p>
          </div>
          <button onClick={() => setPage('profile')}><Settings size={18} /> {t('Paramètres', locale)}</button>
        </div>
      </aside>

      <main className={'main-area ' + (page === 'home' ? 'is-home-page' : '')}>
        <header className="topbar">
          <div className="brand mobile-brand">
            <div className="brand-mark"><Activity /></div>
            <span>fit<span>flow</span></span>
          </div>
          <div className="today-label">{t('TON ESPACE FITNESS', locale)}</div>
          <button className={'avatar ' + (profile.photoDataUrl ? 'has-photo' : '')} onClick={() => setPage('profile')} aria-label={t('Ouvrir le profil', locale)}>
            {profile.photoDataUrl
              ? <img src={profile.photoDataUrl} alt={t('Photo de profil', locale)} />
              : (profile.name || 'U').slice(0, 1).toUpperCase()}
          </button>
        </header>

        {page === 'home' && (
          <div className="page-content home-dashboard">
            <section className="home-greeting">
              <button className="home-profile-button" onClick={() => setPage('profile')} aria-label={t('Ouvrir le profil', locale)}>
                <span className="home-profile-image">
                  {profile.photoDataUrl
                    ? <img src={profile.photoDataUrl} alt={t('Photo de profil', locale)} />
                    : <span>{(profile.name || 'U').trim().slice(0, 1).toUpperCase()}</span>}
                </span>
              </button>
              <div className="home-greeting-copy">
                <span>{t('Bonjour', locale)}</span>
                <h1>{profile.name?.trim() || t('Bienvenue', locale)}</h1>
              </div>
              <div className="home-greeting-actions">
                <button className="home-header-icon" onClick={() => setPage('agenda')} aria-label={t('Ouvrir mon agenda', locale)} title={t('Ouvrir mon agenda', locale)}>
                  <Bell size={19} />
                  <i />
                </button>
                <button className="home-period-chip" onClick={() => setPage('agenda')}>
                  {t('Cette semaine', locale)} <ChevronDown size={14} />
                </button>
              </div>
            </section>

            <section className="home-calendar-card" aria-label={t('Calendrier de la semaine', locale)}>
              <div className="home-calendar-heading">
                <div>
                  <span className="eyebrow">{t('TON PLANNING', locale)}</span>
                  <h2>{t('Cette semaine', locale)}</h2>
                </div>
                <button className="home-calendar-link" onClick={() => setPage('agenda')}>
                  {t('Voir le calendrier', locale)} <ArrowUpRight size={15} />
                </button>
              </div>
              <div className="home-calendar-days">
                {Array.from({ length: 7 }, (_, index) => {
                  const date = new Date(`${weekStartKey}T12:00:00`);
                  date.setDate(date.getDate() + index);
                  const dateKey = getLocalDateKey(date);
                  const dayPlans = plannedItems.filter((item) => item.dateKey === dateKey);
                  const daySessions = workoutHistory.filter((item) => item.dateKey === dateKey);
                  const hasWorkout = dayPlans.some((item) => item.type === 'workout') || daySessions.length > 0;
                  const hasMeal = dayPlans.some((item) => item.type === 'meal') || mealLog.some((item) => item.dateKey === dateKey);
                  return (
                    <button type="button" key={dateKey} className={'home-calendar-day ' + (dateKey === todayKey ? 'today' : '')} onClick={() => setPage('agenda')}>
                      <span>{date.toLocaleDateString(localeTag(locale), { weekday: 'short' }).replace('.', '')}</span>
                      <strong>{date.getDate()}</strong>
                      <i className="home-calendar-dots">
                        {hasWorkout && <b className="workout" />}
                        {hasMeal && <b className="meal" />}
                      </i>
                    </button>
                  );
                })}
              </div>
              <div className="home-calendar-legend">
                <span><i className="workout" /> {t('Entraînement', locale)}</span>
                <span><i className="meal" /> {t('Repas planifié', locale)}</span>
              </div>
            </section>

            <section className="home-overview-card">
              <div className="home-overview-heading">
                <div className="home-overview-title">
                  <span className="home-overview-icon"><Dumbbell size={17} /></span>
                  <div>
                    <span className="eyebrow">{t('SUIVI HEBDOMADAIRE', locale)}</span>
                    <h2>{t('Aperçu des entraînements', locale)}</h2>
                  </div>
                </div>
                <button className="home-overview-expand" onClick={() => setPage('agenda')} aria-label={t('Voir mon agenda', locale)}>
                  <ArrowUpRight size={17} />
                </button>
              </div>

              <div className="home-overview-main">
                <div className="home-progress-ring" style={{ '--progress-angle': `${weeklyProgress * 2.85}deg` }}>
                  <div className="home-progress-core">
                    <span>{weeklyCompletedCount}</span>
                    <strong>{weeklyPlannedWorkouts.length ? `/ ${weeklyPlannedWorkouts.length}` : '—'}</strong>
                    <small>{t('RÉALISÉES', locale)}</small>
                  </div>
                  <span className="home-ring-marker" />
                </div>

                <div className="home-overview-side">
                  <span className="home-overview-kicker">{t('TON ACTIVITÉ', locale)}</span>
                  <h3>{weeklyProgress}%</h3>
                  <p>{weeklyPlannedWorkouts.length
                    ? t('des séances planifiées terminées', locale)
                    : t('Aucune séance planifiée cette semaine', locale)}</p>
                  <div className="home-mini-metrics">
                    <div><span className="home-metric-dot done" /><strong>{weeklyCompletedCount}</strong><small>{t('Terminées', locale)}</small></div>
                    <div><span className="home-metric-dot pending" /><strong>{weeklyRemaining}</strong><small>{t('Restantes', locale)}</small></div>
                    <div><span className="home-metric-dot active" /><strong>{weeklyActiveMinutes}</strong><small>{t('Minutes actives', locale)}</small></div>
                  </div>
                  {weeklyPartialCount > 0 && (
                    <small className="home-partial-note">{weeklyPartialCount} {t('séance(s) partielle(s)', locale)}</small>
                  )}
                </div>
              </div>

              <div className="home-overview-footer">
                <div className="home-overview-progress-label">
                  <span>{t('Progression du planning', locale)}</span>
                  <strong>{weeklyProgress}%</strong>
                </div>
                <div className="home-overview-track"><span style={{ width: `${weeklyProgress}%` }} /></div>
                <div className="home-overview-progress-copy">
                  {weeklyPlannedWorkouts.length
                    ? (weeklyRemaining > 0
                      ? t('Continue comme ça, tu avances vers ton objectif.', locale)
                      : t('Toutes tes séances planifiées sont terminées.', locale))
                    : t('Planifie tes séances dans l’agenda pour suivre ta progression.', locale)}
                  <button className="home-start-button" onClick={() => generate('home')}>
                    {t('Démarrer maintenant', locale)} <ArrowUpRight size={16} />
                  </button>
                </div>
              </div>
            </section>

            <section className="home-quick-stats">
              <article className="home-quick-stat">
                <span className="home-quick-stat-icon"><CheckCircle2 size={17} /></span>
                <div><strong>{completed}</strong><small>{t('Séances au total', locale)}</small></div>
              </article>
              <article className="home-quick-stat">
                <span className="home-quick-stat-icon energy"><Flame size={17} /></span>
                <div><strong>{targets.kcal.toLocaleString(localeTag(locale))}</strong><small>{t('kcal / jour estimées', locale)}</small></div>
              </article>
              <article className="home-quick-stat">
                <span className="home-quick-stat-icon time"><Clock3 size={17} /></span>
                <div><strong>{weeklyActiveMinutes} min</strong><small>{t('Actives cette semaine', locale)}</small></div>
              </article>
            </section>

            <section className="section-block home-training-options">
              <div className="section-heading"><h2>{t('Choisis ton terrain', locale)}</h2><span>{t('ADAPTE TA SÉANCE', locale)}</span></div>
              <div className="mode-grid">
                <button className="mode-card home-mode" onClick={() => generate('home')}>
                  <div className="mode-icon">🏠</div>
                  <div><strong>{t('À la maison', locale)}</strong><p>{t('Sans matériel · Poids du corps', locale)}</p></div>
                  <ArrowUpRight />
                </button>
                <button className="mode-card equip-mode" onClick={() => generate('equipped')}>
                  <div className="mode-icon">🏋️</div>
                  <div><strong>{t('Version équipée', locale)}</strong><p>{t('Selon ton matériel disponible', locale)}</p></div>
                  <ArrowUpRight />
                </button>
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <h2>{t('Nutrition du jour', locale)}</h2>
                <button onClick={() => setPage('nutrition')}>{t('Voir tout', locale)} <ArrowUpRight size={15} /></button>
              </div>
              <div className="macro-card">
                <div className="macro-top">
                  <div><small>{t('OBJECTIF ÉNERGIE (EST.)', locale)}</small><h3>{targets.kcal.toLocaleString(localeTag(locale))} <small>kcal</small></h3></div>
                  <div className="macro-ring"><span>3</span><small>{t('macros', locale)}</small></div>
                </div>
                <div className="macro-bars">
                  <MacroBar label={t('Protéines', locale)} amount={targets.protein} unit="g" color="lime" />
                  <MacroBar label={t('Glucides', locale)} amount={targets.carbs} unit="g" color="blue" />
                  <MacroBar label={t('Lipides', locale)} amount={targets.fat} unit="g" color="orange" />
                </div>
              </div>
            </section>
          </div>
        )}

        {page === 'workout' && (
          <div className="page-content">
            <div className="workout-page-heading">
              <PageTitle eyebrow={t('ENTRAÎNEMENT', locale)} title={t('Ta prochaine séance', locale)} text={t('Génère une routine compatible avec tes équipements.', locale)} />
              <button type="button" className="workout-library-button" onClick={() => setPage('catalog')}>
                <BookOpen size={17} /> {t('Bibliothèque', locale)}
              </button>
            </div>
            <div className="mode-grid">
              <button className="mode-card home-mode" onClick={() => generate('home')}>
                <div className="mode-icon">🏠</div><div><strong>{t('Sans matériel', locale)}</strong><p>{t('Exercices au poids du corps', locale)}</p></div><ArrowUpRight />
              </button>
              <button className="mode-card equip-mode" onClick={() => generate('equipped')}>
                <div className="mode-icon">🏋️</div><div><strong>{t('Avec matériel', locale)}</strong><p>{t('Selon ton profil et tes équipements', locale)}</p></div><ArrowUpRight />
              </button>
            </div>
            <h2 className="subheading">{t('Aperçu des exercices', locale)}</h2>
            <ExerciseRows items={exercises} locale={locale} />
          </div>
        )}

        {page === 'catalog' && (
          <div className="page-content">
            <WorkoutLibrary
              exercises={exercises}
              locale={locale}
              onStart={(exercise) => {
                setWorkoutMeta({ dateKey: getDateKey(), title: exercise.name, originPage: 'catalog' });
                setWorkout([exercise]);
              }}
            />
          </div>
        )}

        {page === 'nutrition' && guestMode && !authSession && (
          <div className="page-content fit-guest-nutrition">
            <PageTitle eyebrow={t('NUTRITION', locale)} title={t('Un suivi nutritionnel à ton rythme', locale)} text={t('Découvre les repères et idées de repas. Crée un compte gratuit pour enregistrer tes repas et suivre tes macros.', locale)} />
            <section className="fit-guest-lock-card"><div className="fit-guest-lock-icon"><Apple size={30}/></div><span className="eyebrow">FONCTIONNALITÉ COMPTE</span><h2>Débloque ton suivi nutrition</h2><p>Enregistre tes repas, suis tes calories et tes macros, puis retrouve tes données sur tous tes appareils.</p><button className="primary-btn" onClick={() => setPage('account')}>Créer un compte gratuitement <ArrowUpRight size={16}/></button><button className="fit-guest-later" onClick={() => setPage('home')}>Plus tard</button></section>
            <section className="meal-list fit-guest-meal-preview">{Array.from({ length: 3 }, (_, index) => meals[index]).map((rawMeal) => {const meal=localizeMeal(rawMeal,locale);return <article className="meal-card" key={meal.id}><div className="meal-info"><small>{t(meal.type,locale).toUpperCase()}</small><h3>{meal.name}</h3><p>{meal.ingredients.join(' · ')}</p></div></article>;})}</section>
          </div>
        )}
        {page === 'nutrition' && (
          <div className="page-content">
            <PageTitle eyebrow={t('ALIMENTATION', locale)} title={t('Équilibre au quotidien', locale)} text={t('Idées de repas et repères nutritionnels estimatifs à adapter à tes besoins.', locale)} />
            <section className="meal-scanner-banner">
              <div className="meal-scanner-copy">
                <span className="scanner-banner-chip"><SparklesInline /> {t('ANALYSE PAR IA', locale)}</span>
                <h2>{t('Ton repas, en un cliché.', locale)}</h2>
                <p>{t('Photographie ton assiette pour obtenir une estimation des calories et des macros. Vérifie les portions avant de l’ajouter à ton journal.', locale)}</p>
                <button className="primary-btn" onClick={() => setShowMealScanner(true)}>
                  <Camera size={17} /> {t('Scanner mon repas', locale)}
                </button>
              </div>
              <div className="meal-scanner-art"><ScanLineInline /></div>
            </section>

            <div className="macro-card nutrition-full">
              <div className="macro-top">
                <div><small>{t('OBJECTIF CALORIQUE / JOUR', locale)}</small><h3>{targets.kcal.toLocaleString(localeTag(locale))} <small>kcal</small></h3></div>
                <div className="consumed-calories"><strong>{Math.round(consumed.calories).toLocaleString(localeTag(locale))}</strong><small>{t('consommées', locale)}</small></div>
              </div>
              <div className="daily-progress-track"><div style={{ width: `${Math.min(100, targets.kcal > 0 ? consumed.calories / targets.kcal * 100 : 0)}%` }} /></div>
              <div className="macro-bars">
                <DailyMacro label={t('Protéines', locale)} amount={consumed.protein} target={targets.protein} color="lime" />
                <DailyMacro label={t('Glucides', locale)} amount={consumed.carbs} target={targets.carbs} color="blue" />
                <DailyMacro label={t('Lipides', locale)} amount={consumed.fat} target={targets.fat} color="orange" />
              </div>
              <p className="daily-progress-note">{t('Les objectifs sont des repères estimatifs. Les valeurs consommées proviennent de tes repas confirmés.', locale)}</p>
            </div>

            <div className="section-heading meal-heading">
              <h2 className="subheading">{t('Repas consommés aujourd’hui', locale)}</h2>
              <span className="meal-count">{todaysMeals.length} {t('repas', locale)}</span>
            </div>
            {todaysMeals.length === 0 ? (
              <div className="empty-meal-log">
                <div className="empty-meal-icon"><Apple size={21} /></div>
                <strong>{t('Ton journal est encore vide', locale)}</strong>
                <p>{t('Scanne ton premier plat ou ajoute un repas pour suivre tes apports de la journée.', locale)}</p>
                <button onClick={() => setShowMealScanner(true)}><Camera size={15} /> {t('Scanner un repas', locale)}</button>
              </div>
            ) : (
              <div className="consumed-meal-list">
                {todaysMeals.map((meal) => (
                  <article className="consumed-meal-card" key={meal.id}>
                    <div className="consumed-meal-top">
                      <div><small>{t(meal.type, locale)} · {new Date(meal.createdAt).toLocaleTimeString(localeTag(locale), { hour: '2-digit', minute: '2-digit' })}</small><h3>{meal.name}</h3></div>
                      <button className="remove-logged-meal" onClick={() => setMealLog((current) => current.filter((entry) => entry.id !== meal.id))} aria-label={`Supprimer ${meal.name}`}><Trash2 size={16} /></button>
                    </div>
                    <p className="consumed-food-names">{meal.items.map((item) => item.quantityGrams ? `${item.name} · ${item.quantityGrams} g` : item.name).join('  •  ')}</p>
                    <div className="consumed-meal-macros">
                      <strong>{meal.totals.calories} kcal</strong>
                      <span>{meal.totals.protein} g {t('protéines', locale)}</span>
                      <span>{meal.totals.carbs} g {t('glucides', locale)}</span>
                      <span>{meal.totals.fat} g {t('lipides', locale)}</span>
                    </div>
                    <small className="estimate-log-note">{t('Estimation nutritionnelle approximative', locale)}</small>
                  </article>
                ))}
              </div>
            )}

            <div className="section-heading meal-heading">
              <h2 className="subheading">{t('Idées de repas', locale)}</h2>
              <button onClick={() => setMealOffset((offset) => (offset + 4) % meals.length)}>
                <RefreshCw size={15} /> {t('Autres idées', locale)}
              </button>
            </div>
            <div className="meal-list" aria-live="polite">
              {Array.from({ length: 4 }, (_, index) => meals[(mealOffset + index) % meals.length]).map((rawMeal) => { const meal = localizeMeal(rawMeal, locale); return (
                <article className="meal-card" key={meal.id}>
                  <div className="meal-info">
                    <small>{t(meal.type, locale).toUpperCase()}</small><h3>{meal.name}</h3>
                    <div className="meal-macros"><span>{meal.kcal} kcal</span><span>{meal.protein}g {t('Protéines', locale).toLowerCase()}</span><span>{meal.carbs}g {t('Glucides', locale).toLowerCase()}</span></div>
                    <p>{meal.ingredients.join(' · ')}</p>
                  </div>
                </article>
              ); })}
            </div>
            <p className="fineprint">{t('Les calories et macronutriments sont des estimations générales, pas une prescription alimentaire.', locale)}</p>
          </div>
        )}

        {page === 'agenda' && (
          <WeeklyAgenda
            profile={profile}
            locale={locale}
            exercises={exercises}
            mealSuggestions={meals}
            plannedItems={plannedItems}
            onSaveItem={savePlannedItem}
            onDeleteItem={deletePlannedItem}
            onBulkAdd={addPlannedItems}
            workoutHistory={workoutHistory}
            mealLog={mealLog}
            onStartWorkout={startPlannedWorkout}
            onConsumeMeal={consumePlannedMeal}
          />
        )}

        {page === 'account' && (
          <div className="page-content"><PageTitle eyebrow={t('COMPTE FITFLOW', locale)} title={t('Connexion et synchronisation', locale)} text={t('Connecte-toi pour sauvegarder et retrouver tes données sur plusieurs appareils.', locale)} /><AccountAccess session={authSession} onSession={handleSessionChange} locale={locale}/>{cloudNotice && <div className="cloud-sync-result">{cloudNotice}</div>}{cloudError && <p className="profile-photo-error">{cloudError}</p>}</div>
        )}

        {page === 'settings' && (
          <div className="page-content">
            <PageTitle eyebrow={t('PARAMÈTRES', locale)} title={t('Paramètres du compte', locale)} text={t('Gère ta connexion et ta session FitFlow.', locale)} />
            <AccountAccess session={authSession} onSession={handleSessionChange} locale={locale}/>
            <button className="profile-settings-back" onClick={() => setPage('profile')}>← Retour au profil</button>
          </div>
        )}

        {page === 'profile' && (
          <div className="page-content">
            <PageTitle eyebrow={t('TON PROFIL', locale)} title={t('Paramètres personnels', locale)} text={t('Modifie tes informations et tes préférences.', locale)} />
            <AccountAccess session={authSession} onSession={handleSessionChange} locale={locale} />
            {cloudNotice && <div className="cloud-sync-result" role="status">{cloudNotice}{cloudShareUrl && <a href={cloudShareUrl} target="_blank" rel="noreferrer">Voir mon profil partagé ↗</a>}</div>}
            {cloudError && <p className="profile-photo-error" role="alert">{cloudError}</p>}
            <ProfileSetup locale={locale} initialProfile={profile} onSave={async (nextProfile) => { await handleProfileSave(nextProfile); setPage('home'); }} />
          </div>
        )}

        <footer className="app-footer">FITFLOW <span>•</span> {t('MOVE WITH PURPOSE', locale)}</footer>
      </main>

      {showMealScanner && <MealScanner locale={locale} onClose={() => setShowMealScanner(false)} onConfirm={confirmScannedMeal} />}

      <nav className="bottom-nav">
        {navItems.map((item) => (
          <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => setPage(item.id)}>
            <item.icon size={20} /><span>{t(item.label, locale)}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function SparklesInline() { return <span aria-hidden="true">✦</span>; }
function ScanLineInline() { return <span aria-hidden="true">◎</span>; }

function DailyMacro({ label, amount, target, color }) {
  const percentage = target > 0 ? Math.min(100, (amount / target) * 100) : 0;
  return (
    <div className="macro-row">
      <div className="macro-label"><span>{label}</span><strong>{Math.round(amount)} / {target} g</strong></div>
      <div className="bar-track"><div className={'bar-fill ' + color} style={{ width: percentage + '%' }} /></div>
    </div>
  );
}

function PageTitle({ eyebrow, title, text }) {
  return <div className="page-title"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{text}</p></div>;
}

function MacroBar({ label, amount, unit, color }) {
  return (
    <div className="macro-row">
      <div className="macro-label"><span>{label}</span><strong>{amount}{unit}</strong></div>
      <div className="bar-track"><div className={'bar-fill ' + color} style={{ width: '100%' }} /></div>
    </div>
  );
}

function ExerciseRows({ items, locale = 'fr' }) {
  return (
    <div className="exercise-list">
      {items.map((rawExercise) => {
        const exercise = localizeExercise(rawExercise, locale);
        return (
          <div className="catalog-row" key={exercise.id}>
            <div className="catalog-emoji">{exercise.type === 'cardio' ? '⚡' : exercise.type === 'core' ? '🧘' : '💪'}</div>
            <div><strong>{exercise.name}</strong><small>{exercise.muscleGroup} · {exercise.reps}</small></div>
            <span className="tiny-pill">{exercise.equipment.includes('none') ? t('Sans matériel', locale) : t('Équipement', locale)}</span>
          </div>
        );
      })}
    </div>
  );
}
