import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Clock3, Pause, Play, RotateCcw, SkipForward, Timer, X } from 'lucide-react';
import { useWorkoutTimer } from '../hooks/useWorkoutTimer.js';

export default function WorkoutPlayer({ workout, onClose, onFinish }) {
  const [index, setIndex] = useState(0);
  const [startedAt] = useState(() => new Date().toISOString());
  const [logs, setLogs] = useState(() => workout.map((exercise) => ({
    completed: Array(exercise.sets || 3).fill(false),
    reps: Array(exercise.sets || 3).fill(exercise.reps || ''),
    weights: Array(exercise.sets || 3).fill('')
  })));

  const exercise = workout[index];
  const timer = useWorkoutTimer(exercise.restSeconds || 60);
  const totalSets = workout.reduce((sum, item) => sum + (item.sets || 3), 0);
  const doneSets = logs.reduce((sum, item) => sum + item.completed.filter(Boolean).length, 0);
  const allDone = doneSets === totalSets;
  const progress = totalSets ? (doneSets / totalSets) * 100 : 0;
  const completedForExercise = logs[index].completed.filter(Boolean).length;

  useEffect(() => {
    timer.reset(exercise.restSeconds || 60);
  }, [index]);

  const setDone = (setIndex, checked) => {
    setLogs((previous) => previous.map((log, i) => i === index
      ? { ...log, completed: log.completed.map((value, j) => j === setIndex ? checked : value) }
      : log
    ));
    if (checked && setIndex < (exercise.sets || 3) - 1) timer.start(exercise.restSeconds || 60);
  };

  const updateSet = (field, setIndex, value) => {
    setLogs((previous) => previous.map((log, i) => i === index
      ? { ...log, [field]: log[field].map((current, j) => j === setIndex ? value : current) }
      : log
    ));
  };

  const format = (seconds) => String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  const move = (delta) => setIndex((current) => Math.min(workout.length - 1, Math.max(0, current + delta)));

  const finishSession = () => {
    onFinish?.({
      startedAt,
      totalSets,
      doneSets,
      allDone,
      exercises: workout.map((item, exerciseIndex) => ({
        id: item.id,
        name: item.name,
        muscleGroup: item.muscleGroup,
        completedSets: logs[exerciseIndex].completed.filter(Boolean).length,
        totalSets: logs[exerciseIndex].completed.length,
        sets: logs[exerciseIndex].completed.map((completed, setIndex) => ({
          completed,
          reps: logs[exerciseIndex].reps[setIndex],
          weight: logs[exerciseIndex].weights[setIndex]
        }))
      }))
    });
  };

  return (
    <div className="player-overlay">
      <div className="player-shell">
        <header className="player-header">
          <button className="icon-btn" onClick={onClose} aria-label="Quitter la séance"><X /></button>
          <div><small>SESSION EN COURS</small><strong>Entraînement</strong></div>
          <div className="player-count">{index + 1}/{workout.length}</div>
        </header>
        <div className="player-progress"><div style={{ width: progress + '%' }} /></div>
        <div className="exercise-visual">
          <div className="exercise-emoji">{exercise.type === 'cardio' ? '⚡' : exercise.type === 'core' ? '🧘' : '🏋️'}</div>
          <span className="visual-tag">{exercise.demoUrl ? 'DÉMONSTRATION' : 'DÉMO À AJOUTER'}</span>
        </div>

        <div className="player-body">
          <div className="exercise-meta">
            <span>{(exercise.type || 'strength').toUpperCase()}</span>
            <span><Clock3 size={14} /> {exercise.restSeconds || 60}s repos</span>
          </div>
          <h1>{exercise.name}</h1>
          <p className="muscle-label">{exercise.muscleGroup}</p>

          <div className="sets-header"><strong>TES SÉRIES</strong><span>{completedForExercise}/{exercise.sets || 3} terminées</span></div>
          <div className="set-list">
            {logs[index].completed.map((checked, i) => (
              <div key={i} className={'set-row ' + (checked ? 'done' : '')}>
                <div className="set-number">Série {i + 1}</div>
                <label className="set-input-label">Reps
                  <input value={logs[index].reps[i]} onChange={(event) => updateSet('reps', i, event.target.value)} />
                </label>
                <label className="set-input-label">Charge
                  <input inputMode="decimal" placeholder="kg" value={logs[index].weights[i]} onChange={(event) => updateSet('weights', i, event.target.value)} />
                </label>
                <button aria-label={'Valider série ' + (i + 1)} className="set-check-button" onClick={() => setDone(i, !checked)}>
                  {checked ? <Check size={18} /> : null}
                </button>
              </div>
            ))}
          </div>

          <details className="instructions">
            <summary>Voir les consignes & conseils</summary>
            <ol>{exercise.instructions?.map((step, i) => <li key={i}>{step}</li>)}</ol>
            <p>{exercise.tips}</p>
          </details>

          <div className="rest-panel">
            <div className="rest-top">
              <div><Timer size={17} /> TEMPS DE REPOS</div>
              <button onClick={() => timer.reset(exercise.restSeconds || 60)} aria-label="Réinitialiser le minuteur"><RotateCcw size={15} /></button>
            </div>
            <div className={'timer-display ' + (timer.remaining === 0 ? 'timer-finished' : '')}>{format(timer.remaining)}</div>
            <div className="timer-actions">
              <button onClick={() => timer.adjust(-15)}>-15s</button>
              <button className="timer-main" onClick={timer.running ? timer.pause : () => timer.start()}>{timer.running ? <Pause size={17} /> : <Play size={17} />} {timer.running ? 'Pause' : 'Démarrer'}</button>
              <button onClick={() => timer.adjust(15)}>+15s</button>
              <button className="timer-skip" onClick={() => timer.reset(0)}><SkipForward size={16} /> Passer</button>
            </div>
          </div>

          <footer className="player-footer">
            <button className="secondary-btn" onClick={() => move(-1)} disabled={index === 0}><ChevronLeft /> Précédent</button>
            <button className="primary-btn" onClick={() => index === workout.length - 1 ? finishSession() : move(1)}>
              {index === workout.length - 1 ? (allDone ? 'Terminer la séance' : 'Enregistrer la séance') : 'Exercice suivant'} <ChevronRight />
            </button>
          </footer>
          {allDone && <div className="completion-banner"><Check size={18} /> Toutes les séries sont terminées, bravo !</div>}
          {!allDone && index === workout.length - 1 && <p className="partial-session-note">Tu peux enregistrer une séance partielle. Les séries cochées seront conservées dans ton historique.</p>}
        </div>
      </div>
    </div>
  );
}
