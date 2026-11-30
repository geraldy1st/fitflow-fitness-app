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
import { localizeExercise, localeTag, t } from './i18n.js';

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
      setWorkoutMeta({ dateKey: getDateKey(), title: mode === 'home' ? 'Séance à la maison' : 'Séance avec matériel', originPage: page });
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
      title: workoutMeta?.title || 'Séance libre',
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
    <div className="app-shell">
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
            <Flame /><strong>Reste régulier.</strong>
            <p>Les petites habitudes font les grands changements.</p>
          </div>
          <button onClick={() => setPage('profile')}><Settings size={18} /> Paramètres</button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="brand mobile-brand">
            <div className="brand-mark"><Activity /></div>
            <span>fit<span>flow</span></span>
          </div>
          <div className="today-label">{t('TON ESPACE FITNESS', locale)}</div>
          <button className="avatar" onClick={() => setPage('profile')} aria-label={t('Ouvrir le profil', locale)}>
            {(profile.name || 'U').slice(0, 1).toUpperCase()}
          </button>
        </header>

        {page === 'home' && (
          <div className="page-content">
            <section className="welcome">
              <div>
                <p className="eyebrow">ESPACE PERSONNEL</p>
                <h1>{greeting}</h1>
                <p className="muted">Ta forme, ton rythme, tes objectifs.</p>
              </div>
              <div className="welcome-icon">⚡</div>
            </section>

            <section className="hero-workout">
              <div className="hero-copy">
                <span className="hero-chip">PROGRAMME DU JOUR</span>
                <h2>Full body<br />essentiel</h2>
                <p>Une séance équilibrée à adapter à ton énergie du jour.</p>
                <button className="primary-btn" onClick={() => generate('home')}>
                  Démarrer ma séance <ArrowUpRight size={18} />
                </button>
              </div>
              <div className="hero-art">
                <div className="art-ring" />
                <div className="art-person">🏃</div>
                <div className="art-stats"><span>30–40</span><small>MINUTES</small></div>
              </div>
            </section>

            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-icon"><Dumbbell /></span>
                <strong>{completed}</strong><small>SÉANCES TERMINÉES</small>
              </div>
              <div className="stat-card">
                <span className="stat-icon orange"><Flame /></span>
                <strong>{targets.kcal.toLocaleString(localeTag(locale))}</strong><small>KCAL / JOUR (EST.)</small>
              </div>
              <div className="stat-card">
                <span className="stat-icon"><BarChart3 /></span>
                <strong>{profile.level === 'beginner' ? 'Débutant' : profile.level === 'intermediate' ? 'Intermédiaire' : 'Avancé'}</strong>
                <small>TON NIVEAU</small>
              </div>
            </div>

            <section className="section-block">
              <div className="section-heading"><h2>Choisis ton terrain</h2><span>ADAPTE TA SÉANCE</span></div>
              <div className="mode-grid">
                <button className="mode-card home-mode" onClick={() => generate('home')}>
                  <div className="mode-icon">🏠</div>
                  <div><strong>À la maison</strong><p>Sans matériel · Poids du corps</p></div>
                  <ArrowUpRight />
                </button>
                <button className="mode-card equip-mode" onClick={() => generate('equipped')}>
                  <div className="mode-icon">🏋️</div>
                  <div><strong>Version équipée</strong><p>Selon ton matériel disponible</p></div>
                  <ArrowUpRight />
                </button>
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <h2>Nutrition du jour</h2>
                <button onClick={() => setPage('nutrition')}>Voir tout <ArrowUpRight size={15} /></button>
              </div>
              <div className="macro-card">
                <div className="macro-top">
                  <div><small>OBJECTIF ÉNERGIE (EST.)</small><h3>{targets.kcal.toLocaleString(localeTag(locale))} <small>kcal</small></h3></div>
                  <div className="macro-ring"><span>3</span><small>macros</small></div>
                </div>
                <div className="macro-bars">
                  <MacroBar label="Protéines" amount={targets.protein} unit="g" color="lime" />
                  <MacroBar label="Glucides" amount={targets.carbs} unit="g" color="blue" />
                  <MacroBar label="Lipides" amount={targets.fat} unit="g" color="orange" />
                </div>
              </div>
            </section>
          </div>
        )}

        {page === 'workout' && (
          <div className="page-content">
            <PageTitle eyebrow="ENTRAÎNEMENT" title="Ta prochaine séance" text="Génère une routine compatible avec tes équipements." />
            <div className="mode-grid">
              <button className="mode-card home-mode" onClick={() => generate('home')}>
                <div className="mode-icon">🏠</div><div><strong>Sans matériel</strong><p>Exercices au poids du corps</p></div><ArrowUpRight />
              </button>
              <button className="mode-card equip-mode" onClick={() => generate('equipped')}>
                <div className="mode-icon">🏋️</div><div><strong>Avec matériel</strong><p>Selon ton profil et tes équipements</p></div><ArrowUpRight />
              </button>
            </div>
            <h2 className="subheading">Aperçu des exercices</h2>
            <ExerciseRows items={exercises} locale={locale} />
          </div>
        )}

        {page === 'catalog' && (
          <div className="page-content">
            <PageTitle eyebrow="BIBLIOTHÈQUE" title="Catalogue d’exercices" text="Consulte les mouvements disponibles dans le prototype." />
            <div className="exercise-list">
              {exercises.map((exercise) => (
                <article className="catalog-card" key={exercise.id}>
                  <div className="catalog-emoji large">{exercise.type === 'cardio' ? '⚡' : exercise.type === 'core' ? '🧘' : '💪'}</div>
                  <div className="catalog-details">
                    <div className="catalog-label">{exercise.type.toUpperCase()}</div>
                    <h3>{exercise.name}</h3>
                    <p>{exercise.muscleGroup}</p>
                    <div className="instructions-inline">
                      {exercise.instructions.map((step, index) => <p key={index}>{index + 1}. {step}</p>)}
                    </div>
                    <span className="tiny-pill">{exercise.equipment.includes('none') ? 'Poids du corps' : 'Matériel'}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {page === 'nutrition' && (
          <div className="page-content">
            <PageTitle eyebrow="ALIMENTATION" title="Équilibre au quotidien" text="Idées de repas et repères nutritionnels estimatifs à adapter à tes besoins." />
            <section className="meal-scanner-banner">
              <div className="meal-scanner-copy">
                <span className="scanner-banner-chip"><SparklesInline /> ANALYSE PAR IA</span>
                <h2>Ton repas, en un cliché.</h2>
                <p>Photographie ton assiette pour obtenir une estimation des calories et des macros. Vérifie les portions avant de l’ajouter à ton journal.</p>
                <button className="primary-btn" onClick={() => setShowMealScanner(true)}>
                  <Camera size={17} /> Scanner mon repas
                </button>
              </div>
              <div className="meal-scanner-art"><ScanLineInline /></div>
            </section>

            <div className="macro-card nutrition-full">
              <div className="macro-top">
                <div><small>OBJECTIF CALORIQUE / JOUR</small><h3>{targets.kcal.toLocaleString(localeTag(locale))} <small>kcal</small></h3></div>
                <div className="consumed-calories"><strong>{Math.round(consumed.calories).toLocaleString(localeTag(locale))}</strong><small>consommées</small></div>
              </div>
              <div className="daily-progress-track"><div style={{ width: `${Math.min(100, targets.kcal > 0 ? consumed.calories / targets.kcal * 100 : 0)}%` }} /></div>
              <div className="macro-bars">
                <DailyMacro label="Protéines" amount={consumed.protein} target={targets.protein} color="lime" />
                <DailyMacro label="Glucides" amount={consumed.carbs} target={targets.carbs} color="blue" />
                <DailyMacro label="Lipides" amount={consumed.fat} target={targets.fat} color="orange" />
              </div>
              <p className="daily-progress-note">Les objectifs sont des repères estimatifs. Les valeurs consommées proviennent de tes repas confirmés.</p>
            </div>

            <div className="section-heading meal-heading">
              <h2 className="subheading">Repas consommés aujourd’hui</h2>
              <span className="meal-count">{todaysMeals.length} repas</span>
            </div>
            {todaysMeals.length === 0 ? (
              <div className="empty-meal-log">
                <div className="empty-meal-icon"><Apple size={21} /></div>
                <strong>Ton journal est encore vide</strong>
                <p>Scanne ton premier plat ou ajoute un repas pour suivre tes apports de la journée.</p>
                <button onClick={() => setShowMealScanner(true)}><Camera size={15} /> Scanner un repas</button>
              </div>
            ) : (
              <div className="consumed-meal-list">
                {todaysMeals.map((meal) => (
                  <article className="consumed-meal-card" key={meal.id}>
                    <div className="consumed-meal-top">
                      <div><small>{meal.type} · {new Date(meal.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small><h3>{meal.name}</h3></div>
                      <button className="remove-logged-meal" onClick={() => setMealLog((current) => current.filter((entry) => entry.id !== meal.id))} aria-label={`Supprimer ${meal.name}`}><Trash2 size={16} /></button>
                    </div>
                    <p className="consumed-food-names">{meal.items.map((item) => item.quantityGrams ? `${item.name} · ${item.quantityGrams} g` : item.name).join('  •  ')}</p>
                    <div className="consumed-meal-macros">
                      <strong>{meal.totals.calories} kcal</strong>
                      <span>{meal.totals.protein} g prot.</span>
                      <span>{meal.totals.carbs} g gluc.</span>
                      <span>{meal.totals.fat} g lip.</span>
                    </div>
                    <small className="estimate-log-note">Estimation nutritionnelle approximative</small>
                  </article>
                ))}
              </div>
            )}

            <div className="section-heading meal-heading">
              <h2 className="subheading">Idées de repas</h2>
              <button onClick={() => setMealOffset((offset) => (offset + 4) % meals.length)}>
                <RefreshCw size={15} /> Autres idées
              </button>
            </div>
            <div className="meal-list" aria-live="polite">
              {Array.from({ length: 4 }, (_, index) => meals[(mealOffset + index) % meals.length]).map((meal) => (
                <article className="meal-card" key={meal.id}>
                  <div className="meal-info">
                    <small>{meal.type.toUpperCase()}</small><h3>{meal.name}</h3>
                    <div className="meal-macros"><span>{meal.kcal} kcal</span><span>{meal.protein}g prot.</span><span>{meal.carbs}g gluc.</span></div>
                    <p>{meal.ingredients.join(' · ')}</p>
                  </div>
                </article>
              ))}
            </div>
            <p className="fineprint">Les calories et macronutriments sont des estimations générales, pas une prescription alimentaire.</p>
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
            <PageTitle eyebrow="TON PROFIL" title="Paramètres personnels" text="Modifie tes informations et tes préférences." />
            <ProfileSetup locale={locale} initialProfile={profile} onSave={(nextProfile) => { setProfile(nextProfile); setPage('home'); }} />
          </div>
        )}

        <footer className="app-footer">FITFLOW <span>•</span> MOVE WITH PURPOSE</footer>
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
      {items.map((exercise) => (
        <div className="catalog-row" key={exercise.id}>
          <div className="catalog-emoji">{exercise.type === 'cardio' ? '⚡' : exercise.type === 'core' ? '🧘' : '💪'}</div>
          <div><strong>{exercise.name}</strong><small>{exercise.muscleGroup} · {exercise.reps}</small></div>
          <span className="tiny-pill">{exercise.equipment.includes('none') ? 'Sans matériel' : 'Équipement'}</span>
        </div>
      ))}
    </div>
  );
}
