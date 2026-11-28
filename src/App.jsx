import { useMemo, useState } from 'react';
import {
  Activity, Apple, ArrowUpRight, BarChart3, Dumbbell, Flame, RefreshCw,
  Home, Settings, User
} from 'lucide-react';
import exercises from './data/exercises.json';
import meals from './data/meals.json';
import ProfileSetup from './components/ProfileSetup.jsx';
import WorkoutPlayer from './components/WorkoutPlayer.jsx';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { calculateNutritionTargets } from './utils/calculations.js';
import { generateWorkout } from './services/workoutService.js';

const navItems = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'workout', label: 'Séance', icon: Dumbbell },
  { id: 'catalog', label: 'Catalogue', icon: Activity },
  { id: 'nutrition', label: 'Nutrition', icon: Apple },
  { id: 'profile', label: 'Profil', icon: User }
];

export default function App() {
  const [profile, setProfile] = useLocalStorage('fitflow-profile', null);
  const [page, setPage] = useState('home');
  const [workout, setWorkout] = useState(null);
  const [mealOffset, setMealOffset] = useState(0);
  const [completed, setCompleted] = useLocalStorage('fitflow-completed', 0);
  const targets = useMemo(
    () => profile ? calculateNutritionTargets(profile) : null,
    [profile]
  );

  const generate = (mode) => {
    const routine = generateWorkout(profile, mode);
    if (routine.length) setWorkout(routine);
  };

  if (!profile) return <ProfileSetup onSave={setProfile} />;
  if (workout) {
    return (
      <WorkoutPlayer
        workout={workout}
        onClose={() => {
          setWorkout(null);
          setCompleted((value) => value + 1);
          setPage('home');
        }}
      />
    );
  }

  const greeting = profile.goal === 'gain'
    ? 'Prêt à progresser ?'
    : profile.goal === 'loss'
      ? 'Chaque pas compte.'
      : 'On bouge aujourd’hui ?';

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
              <item.icon size={19} /><span>{item.label}</span>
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
          <div className="today-label">TON ESPACE FITNESS</div>
          <button className="avatar" onClick={() => setPage('profile')} aria-label="Ouvrir le profil">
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
                <strong>{targets.kcal.toLocaleString('fr-FR')}</strong><small>KCAL / JOUR (EST.)</small>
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
                  <div><small>OBJECTIF ÉNERGIE (EST.)</small><h3>{targets.kcal.toLocaleString('fr-FR')} <small>kcal</small></h3></div>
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
            <ExerciseRows items={exercises} />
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
            <div className="macro-card nutrition-full">
              <div className="macro-top"><div><small>CALORIES ESTIMÉES</small><h3>{targets.kcal.toLocaleString('fr-FR')} <small>kcal / jour</small></h3></div></div>
              <div className="macro-bars">
                <MacroBar label="Protéines" amount={targets.protein} unit="g" color="lime" />
                <MacroBar label="Glucides" amount={targets.carbs} unit="g" color="blue" />
                <MacroBar label="Lipides" amount={targets.fat} unit="g" color="orange" />
              </div>
            </div>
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

        {page === 'profile' && (
          <div className="page-content">
            <PageTitle eyebrow="TON PROFIL" title="Paramètres personnels" text="Modifie tes informations et tes préférences." />
            <ProfileSetup initialProfile={profile} onSave={(nextProfile) => { setProfile(nextProfile); setPage('home'); }} />
          </div>
        )}

        <footer className="app-footer">FITFLOW <span>•</span> MOVE WITH PURPOSE</footer>
      </main>

      <nav className="bottom-nav">
        {navItems.map((item) => (
          <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => setPage(item.id)}>
            <item.icon size={20} /><span>{item.label}</span>
          </button>
        ))}
      </nav>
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

function ExerciseRows({ items }) {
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
