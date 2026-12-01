import { useMemo, useState } from 'react';
import {
  Activity, Apple, ArrowUpRight, BarChart3, Dumbbell, Flame, RefreshCw,
  Home, Settings, User, Camera, Trash2, CalendarDays
} from 'lucide-react';
import exercises from './data/exercises.json';
import meals from './data/meals.json';
import ProfileSetup from './components/ProfileSetup.jsx';
import WorkoutPlayer from './components/WorkoutPlayer.jsx';
import MealScanner from './components/MealScanner.jsx';
import WeeklyAgenda, { getDateKey } from './components/WeeklyAgenda.jsx';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { calculateNutritionTargets } from './utils/calculations.js';
import { generateWorkout } from './services/workoutService.js';
import { localizeExercise, localizeMeal, localeTag, t } from './i18n.js';

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const navItems = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'workout', label: 'Séance', icon: Dumbbell },
  { id: 'catalog', label: 'Catalogue', icon: Activity },
  { id: 'nutrition', label: 'Nutrition', icon: Apple },
  { id: 'agenda', label: 'Agenda', icon: CalendarDays },
  { id: 'profile', label: 'Profil', icon: User }
];

export default function App() {
  const [profile, setProfile] = useLocalStorage('fitflow-profile', null);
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
  const todayKey = getDateKey();
  const todaysMeals = mealLog.filter((meal) => meal.dateKey === todayKey);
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

  if (!profile) return <ProfileSetup locale={locale} onSave={setProfile} />;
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

  const greeting = profile.goal === 'gain'
    ? t('Prêt à progresser ?', locale)
    : profile.goal === 'loss'
      ? t('Chaque pas compte.', locale)
      : t('On bouge aujourd’hui ?', locale);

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

      <main className="main-area">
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
          <div className="page-content">
            <section className="welcome">
              <div>
                <p className="eyebrow">{t('ESPACE PERSONNEL', locale)}</p>
                <h1>{greeting}</h1>
                <p className="muted">{t('Ta forme, ton rythme, tes objectifs.', locale)}</p>
              </div>
              <button className="welcome-profile-button" onClick={() => setPage('profile')} aria-label={t('Modifier la photo de profil', locale)}>
                <span className="welcome-profile-photo">
                  {profile.photoDataUrl
                    ? <img src={profile.photoDataUrl} alt={t('Photo de profil', locale)} />
                    : <span>{(profile.name || 'U').slice(0, 1).toUpperCase()}</span>}
                </span>
                <span className="welcome-profile-camera"><Camera size={14} /></span>
              </button>
            </section>

            <section className="hero-workout">
              <div className="hero-copy">
                <span className="hero-chip">{t('PROGRAMME DU JOUR', locale)}</span>
                <h2>{t('Full body', locale)}<br />{t('essentiel', locale)}</h2>
                <p>{t('Une séance équilibrée à adapter à ton énergie du jour.', locale)}</p>
                <button className="primary-btn" onClick={() => generate('home')}>
                  {t('Démarrer ma séance', locale)} <ArrowUpRight size={18} />
                </button>
              </div>
              <div className="hero-art">
                <div className="art-ring" />
                <div className="art-person">🏃</div>
                <div className="art-stats"><span>30–40</span><small>{t('MINUTES', locale)}</small></div>
              </div>
            </section>

            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-icon"><Dumbbell /></span>
                <strong>{completed}</strong><small>{t('SÉANCES TERMINÉES', locale)}</small>
              </div>
              <div className="stat-card">
                <span className="stat-icon orange"><Flame /></span>
                <strong>{targets.kcal.toLocaleString(localeTag(locale))}</strong><small>{t('KCAL / JOUR (EST.)', locale)}</small>
              </div>
              <div className="stat-card">
                <span className="stat-icon"><BarChart3 /></span>
                <strong>{t(profile.level === 'beginner' ? 'Débutant' : profile.level === 'intermediate' ? 'Intermédiaire' : 'Avancé', locale)}</strong>
                <small>{t('TON NIVEAU', locale)}</small>
              </div>
            </div>

            <section className="section-block">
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
            <PageTitle eyebrow={t('ENTRAÎNEMENT', locale)} title={t('Ta prochaine séance', locale)} text={t('Génère une routine compatible avec tes équipements.', locale)} />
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
            <PageTitle eyebrow={t('BIBLIOTHÈQUE', locale)} title={t('Catalogue d’exercices', locale)} text={t('Consulte les mouvements disponibles dans le prototype.', locale)} />
            <div className="exercise-list">
              {exercises.map((rawExercise) => {
                const exercise = localizeExercise(rawExercise, locale);
                return (
                <article className="catalog-card" key={exercise.id}>
                  <div className="catalog-emoji large">{exercise.type === 'cardio' ? '⚡' : exercise.type === 'core' ? '🧘' : '💪'}</div>
                  <div className="catalog-details">
                    <div className="catalog-label">{t(exercise.type.toUpperCase(), locale)}</div>
                    <h3>{exercise.name}</h3>
                    <p>{exercise.muscleGroup}</p>
                    <div className="instructions-inline">
                      {exercise.instructions.map((step, index) => <p key={index}>{index + 1}. {step}</p>)}
                    </div>
                    <span className="tiny-pill">{exercise.equipment.includes('none') ? t('Poids du corps', locale) : t('Matériel', locale)}</span>
                  </div>
                </article>
              ); })}
            </div>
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

        {page === 'profile' && (
          <div className="page-content">
            <PageTitle eyebrow={t('TON PROFIL', locale)} title={t('Paramètres personnels', locale)} text={t('Modifie tes informations et tes préférences.', locale)} />
            <ProfileSetup locale={locale} initialProfile={profile} onSave={(nextProfile) => { setProfile(nextProfile); setPage('home'); }} />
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
