import { useEffect, useRef, useState } from 'react';
import {
  Check, ChevronLeft, ChevronRight, Clock3, Maximize2, Minimize2,
  Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX, X
} from 'lucide-react';
import { useWorkoutTimer } from '../hooks/useWorkoutTimer.js';

export default function WorkoutPlayer({ workout, onClose, onFinish }) {
  const [index, setIndex] = useState(0);
  const [startedAt] = useState(() => new Date().toISOString());
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const audioContextRef = useRef(null);
  const previousRemainingRef = useRef(null);

  const [logs, setLogs] = useState(() => workout.map((exercise) => ({
    completed: Array(exercise.sets || 3).fill(false),
    reps: Array(exercise.sets || 3).fill(exercise.reps || ''),
    weights: Array(exercise.sets || 3).fill('')
  })));

  const exercise = workout[index];
  const setCount = exercise.sets || 3;
  const timer = useWorkoutTimer(exercise.restSeconds || 60);
  const totalSets = workout.reduce((sum, item) => sum + (item.sets || 3), 0);
  const doneSets = logs.reduce((sum, item) => sum + item.completed.filter(Boolean).length, 0);
  const allDone = doneSets === totalSets;
  const progress = totalSets ? (doneSets / totalSets) * 100 : 0;
  const completedForExercise = logs[index].completed.filter(Boolean).length;
  const nextSetIndex = logs[index].completed.findIndex((completed) => !completed);
  const displayedSetIndex = nextSetIndex === -1 ? setCount - 1 : nextSetIndex;
  const currentReps = logs[index].reps[displayedSetIndex] || exercise.reps || '—';
  const currentWeight = logs[index].weights[displayedSetIndex];
  const videoUrl = exercise.videoUrl || (/\.(mp4|webm|ogg)(?:[?#].*)?$/i.test(exercise.demoUrl || '') ? exercise.demoUrl : '');
  const imageUrl = exercise.imageUrl || (exercise.demoUrl && !videoUrl ? exercise.demoUrl : '');
  const exerciseEmoji = exercise.type === 'cardio' ? '⚡' : exercise.type === 'core' ? '🧘' : '🏋️';

  useEffect(() => {
    timer.reset(exercise.restSeconds || 60);
    setImageFailed(false);
    previousRemainingRef.current = exercise.restSeconds || 60;
  }, [index]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return undefined;
    let lock = null;
    let cancelled = false;

    const requestWakeLock = async () => {
      if (cancelled || document.visibilityState !== 'visible') return;
      try {
        const nextLock = await navigator.wakeLock.request('screen');
        if (cancelled) {
          await nextLock.release();
          return;
        }
        lock = nextLock;
      } catch {
        // Le verrouillage d'écran dépend du navigateur et de ses permissions.
      }
    };

    requestWakeLock();
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !lock) requestWakeLock();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (lock) lock.release().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const previous = previousRemainingRef.current;
    if (timer.running && previous !== null && previous > 10 && timer.remaining <= 10 && timer.remaining > 0) {
      playTone('warning');
      if (voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance('Plus que dix secondes.'));
      }
    }

    if (previous !== null && previous > 0 && timer.remaining === 0) {
      playTone('end');
      if (voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance('Repos terminé. À toi de jouer.'));
      }
    }
    previousRemainingRef.current = timer.remaining;
  }, [timer.remaining, timer.running, soundEnabled, voiceEnabled]);

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const playTone = (kind) => {
    if (!soundEnabled || typeof window === 'undefined') return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    try {
      const context = audioContextRef.current || new AudioContextClass();
      audioContextRef.current = context;
      if (context.state === 'suspended') context.resume();
      const frequencies = kind === 'end' ? [660, 880] : [520];
      frequencies.forEach((frequency, position) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const startAt = context.currentTime + position * 0.16;
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, startAt);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.16, startAt + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.25);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + 0.27);
      });
    } catch {
      // Le navigateur peut bloquer l'audio selon ses réglages.
    }
  };

  const unlockAudio = () => {
    if (typeof window === 'undefined') return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      const context = audioContextRef.current || new AudioContextClass();
      audioContextRef.current = context;
      if (context.state === 'suspended') context.resume();
    } catch {
      // Audio non disponible sur cet appareil.
    }
  };

  const toggleSound = () => {
    if (!soundEnabled) unlockAudio();
    setSoundEnabled((enabled) => !enabled);
  };

  const toggleVoice = () => {
    if (!voiceEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance('Guidage vocal activé.'));
    }
    setVoiceEnabled((enabled) => !enabled);
  };

  const updateSet = (field, setIndex, value) => {
    setLogs((previous) => previous.map((log, i) => i === index
      ? { ...log, [field]: log[field].map((current, j) => j === setIndex ? value : current) }
      : log
    ));
  };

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

  const move = (delta) => {
    const nextIndex = Math.min(workout.length - 1, Math.max(0, index + delta));
    if (nextIndex !== index) {
      setEditorOpen(false);
      setInstructionsOpen(false);
      timer.reset(workout[nextIndex].restSeconds || 60);
      setIndex(nextIndex);
      if (voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(
          'Exercice suivant : ' + workout[nextIndex].name
        ));
      }
    }
  };

  const handleMainAction = () => {
    if (nextSetIndex === -1) {
      if (index === workout.length - 1) finishSession();
      else move(1);
      return;
    }

    setLogs((previous) => previous.map((log, i) => i === index
      ? { ...log, completed: log.completed.map((value, j) => j === nextSetIndex ? true : value) }
      : log
    ));

    const hasAnotherSet = completedForExercise + 1 < setCount;
    if (hasAnotherSet) {
      timer.start(exercise.restSeconds || 60);
      if (voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance('Série terminée. Temps de repos.'));
      }
    } else {
      timer.reset(0);
      if (voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(
          index === workout.length - 1 ? 'Dernier exercice terminé.' : 'Exercice terminé. Passe au suivant.'
        ));
      }
    }
  };

  const toggleFullscreen = async () => {
    const player = document.querySelector('.player-overlay');
    try {
      if (!document.fullscreenElement && player?.requestFullscreen) await player.requestFullscreen();
      else if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
    } catch {
      // Le plein écran natif n'est pas proposé par tous les navigateurs.
    }
  };

  const format = (seconds) => String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  const mainLabel = nextSetIndex !== -1
    ? 'SÉRIE TERMINÉE'
    : index === workout.length - 1
      ? (allDone ? 'TERMINER LA SÉANCE' : 'ENREGISTRER LA SÉANCE')
      : 'EXERCICE SUIVANT';

  return (
    <div className="player-overlay">
      <div className="player-shell">
        <header className="player-header">
          <button className="icon-btn" onClick={onClose} aria-label="Quitter la séance"><X /></button>
          <div className="player-heading-copy">
            <small>SESSION EN COURS</small>
            <strong>Entraînement</strong>
          </div>
          <div className="player-count">{index + 1}<span> / {workout.length}</span></div>
          <div className="player-tools">
            <button className={'player-tool ' + (soundEnabled ? 'is-active' : '')} onClick={toggleSound} aria-label={soundEnabled ? 'Désactiver les sons' : 'Activer les sons'} title="Alertes sonores">
              {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            <button className={'player-tool ' + (voiceEnabled ? 'is-active' : '')} onClick={toggleVoice} aria-label={voiceEnabled ? 'Désactiver le guidage vocal' : 'Activer le guidage vocal'} title="Guidage vocal">
              <span className="voice-tool-label">VOIX</span>
            </button>
            <button className="player-tool fullscreen-tool" onClick={toggleFullscreen} aria-label={isFullscreen ? 'Quitter le plein écran' : 'Passer en plein écran'} title="Plein écran">
              {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
          </div>
        </header>

        <div className="player-progress" aria-label={'Progression de la séance : ' + Math.round(progress) + '%'}>
          <div style={{ width: progress + '%' }} />
        </div>

        <section className="exercise-visual" aria-label="Démonstration de l'exercice">
          {videoUrl && !imageFailed ? (
            <video key={videoUrl} className="exercise-media" src={videoUrl} autoPlay muted loop playsInline onError={() => setImageFailed(true)} />
          ) : imageUrl && !imageFailed ? (
            <img className="exercise-media" src={imageUrl} alt={'Démonstration : ' + exercise.name} onError={() => setImageFailed(true)} />
          ) : (
            <div className="exercise-placeholder">
              <span className="exercise-emoji">{exerciseEmoji}</span>
              <span className="visual-tag">DÉMONSTRATION À VENIR</span>
            </div>
          )}
          <span className="visual-index">EXERCICE {index + 1} / {workout.length}</span>
        </section>

        <section className="exercise-heading">
          <div className="exercise-title-block">
            <div className="exercise-meta">
              <span>{(exercise.type || 'strength').toUpperCase()}</span>
              <span><Clock3 size={13} /> {exercise.restSeconds || 60}s de repos</span>
            </div>
            <h1>{exercise.name}</h1>
            <p className="muscle-label">{exercise.muscleGroup}</p>
          </div>
          <div className="exercise-heading-tools">
            <button className="exercise-help-button" onClick={() => setInstructionsOpen(true)}>Consignes</button>
            <button className="edit-sets-button" onClick={() => setEditorOpen(true)}>Modifier</button>
          </div>
        </section>

        <section className="focus-work-area">
          <div className="rest-panel focus-rest-panel">
            <div className="rest-top">
              <div><Clock3 size={16} /> TEMPS DE REPOS</div>
              <button onClick={() => timer.reset(exercise.restSeconds || 60)} aria-label="Réinitialiser le minuteur"><RotateCcw size={15} /></button>
            </div>
            <div className={'timer-display ' + (timer.remaining === 0 ? 'timer-finished' : '')}>
              {timer.remaining === 0 ? 'PRÊT' : format(timer.remaining)}
            </div>
            <div className="timer-controls">
              <button onClick={() => timer.adjust(-15)} aria-label="Retirer 15 secondes">−15s</button>
              <button className="timer-main" onClick={timer.running ? timer.pause : () => timer.start()}>
                {timer.running ? <Pause size={15} /> : <Play size={15} />}
                {timer.running ? 'Pause' : timer.remaining === 0 ? 'Relancer' : 'Démarrer'}
              </button>
              <button onClick={() => timer.adjust(15)} aria-label="Ajouter 15 secondes">+15s</button>
              <button className="timer-skip" onClick={() => timer.reset(0)}><SkipForward size={14} /> Passer</button>
            </div>
          </div>

          <div className="sets-summary">
            <div className="sets-summary-top">
              <div>
                <span className="sets-kicker">SÉRIES</span>
                <div className="sets-number">
                  <strong>{completedForExercise === setCount ? setCount : completedForExercise + 1}</strong>
                  <span> / {setCount}</span>
                </div>
              </div>
              <div className="set-progress-dots" aria-label={completedForExercise + ' séries terminées sur ' + setCount}>
                {logs[index].completed.map((done, i) => (
                  <span key={i} className={(done ? 'is-done ' : '') + (i === nextSetIndex ? 'is-current' : '')} />
                ))}
              </div>
            </div>
            <div className="set-prescription">
              <strong>{currentReps}</strong>
              <span>répétitions</span>
              {currentWeight && <><i /> <strong>{currentWeight} kg</strong></>}
            </div>
            <div className="sets-summary-foot">
              <span>{completedForExercise} série{completedForExercise > 1 ? 's' : ''} validée{completedForExercise > 1 ? 's' : ''}</span>
              <span>{completedForExercise === setCount ? 'Exercice terminé' : 'Série à effectuer'}</span>
            </div>
          </div>
        </section>

        <footer className="player-footer focus-player-footer">
          <button className="secondary-btn" onClick={() => move(-1)} disabled={index === 0} aria-label="Exercice précédent">
            <ChevronLeft size={18} /><span>Précédent</span>
          </button>
          <button className="primary-btn focus-primary-btn" onClick={handleMainAction}>
            {nextSetIndex === -1 && index === workout.length - 1 && allDone ? <Check size={19} /> : null}
            {mainLabel}
            {nextSetIndex === -1 && index < workout.length - 1 ? <ChevronRight size={19} /> : null}
          </button>
        </footer>


        {instructionsOpen && (
          <div className="set-editor-backdrop" role="presentation" onClick={() => setInstructionsOpen(false)}>
            <section className="set-editor instructions-editor" role="dialog" aria-modal="true" aria-labelledby="exercise-instructions-title" onClick={(event) => event.stopPropagation()}>
              <header>
                <div>
                  <span>TECHNIQUE & CONSEILS</span>
                  <h2 id="exercise-instructions-title">{exercise.name}</h2>
                </div>
                <button className="icon-btn" onClick={() => setInstructionsOpen(false)} aria-label="Fermer"><X size={18} /></button>
              </header>
              {exercise.instructions?.length ? (
                <ol className="exercise-instructions-list">
                  {exercise.instructions.map((step, i) => <li key={i}>{step}</li>)}
                </ol>
              ) : <p className="instructions-empty">Aucune consigne détaillée n'est renseignée pour cet exercice.</p>}
              {exercise.tips && <p className="exercise-tip"><strong>Conseil</strong>{exercise.tips}</p>}
              <button className="primary-btn editor-done-button" onClick={() => setInstructionsOpen(false)}>Compris</button>
            </section>
          </div>
        )}

        {editorOpen && (
          <div className="set-editor-backdrop" role="presentation" onClick={() => setEditorOpen(false)}>
            <section className="set-editor" role="dialog" aria-modal="true" aria-labelledby="set-editor-title" onClick={(event) => event.stopPropagation()}>
              <header>
                <div>
                  <span>PERSONNALISER</span>
                  <h2 id="set-editor-title">Tes séries</h2>
                </div>
                <button className="icon-btn" onClick={() => setEditorOpen(false)} aria-label="Fermer"><X size={18} /></button>
              </header>
              <div className="set-editor-list">
                {logs[index].completed.map((done, i) => (
                  <div className="set-editor-row" key={i}>
                    <span className="set-editor-number">{i + 1}{done ? <Check size={14} /> : null}</span>
                    <label>Répétitions
                      <input value={logs[index].reps[i]} onChange={(event) => updateSet('reps', i, event.target.value)} />
                    </label>
                    <label>Charge (kg)
                      <input inputMode="decimal" placeholder="—" value={logs[index].weights[i]} onChange={(event) => updateSet('weights', i, event.target.value)} />
                    </label>
                  </div>
                ))}
              </div>
              <button className="primary-btn editor-done-button" onClick={() => setEditorOpen(false)}>Enregistrer</button>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
