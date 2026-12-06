import { useEffect, useRef, useState } from 'react';
import {
  Check, ChevronLeft, FileAudio, Maximize2, Minimize2,
  Pause, Play, RotateCcw, SkipForward, Upload, Volume2, VolumeX, X
} from 'lucide-react';
import { useWorkoutTimer } from '../hooks/useWorkoutTimer.js';
import { localizeExercise, t } from '../i18n.js';
import { deleteWorkoutSound, loadWorkoutSound, saveWorkoutSound } from '../utils/workoutSoundStorage.js';

const DEFAULT_WHISTLE_URL = `${import.meta.env.BASE_URL}audio/football-referee-whistle.wav`;

export default function WorkoutPlayer({ workout, profile, onUpdateProfile, locale = 'fr', onClose, onFinish }) {
  const [index, setIndex] = useState(0);
  const [startedAt] = useState(() => new Date().toISOString());
  const [soundEnabled, setSoundEnabled] = useState(() => profile?.tabataSoundEnabled ?? profile?.showSetCompleteButton === false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [manualPhase, setManualPhase] = useState('work');
  const [workoutPhase, setWorkoutPhase] = useState('preparation');
  const preparationSeconds = 15;
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [tabataPhase, setTabataPhase] = useState('idle');
  const [customSoundUrl, setCustomSoundUrl] = useState(null);
  const [customSoundName, setCustomSoundName] = useState('');
  const [soundError, setSoundError] = useState('');
  const soundFileInputRef = useRef(null);
  const customSoundUrlRef = useRef(null);
  const whistleAudioRef = useRef(null);
  const audioContextRef = useRef(null);
  const autoStartNextRef = useRef(false);
  const preparationStartedRef = useRef(false);
  const handledExpiryRef = useRef('');
  const previousRemainingRef = useRef(null);

  const showSetCompleteButton = profile?.showSetCompleteButton !== false;
  const tabataWorkSeconds = Math.max(5, Math.min(300, Number(profile?.tabataWorkSeconds) || 20));
  const tabataRestSeconds = Math.max(0, Math.min(180, Number(profile?.tabataRestSeconds ?? 10) || 0));
  const isTabataMode = !showSetCompleteButton;

  const [logs, setLogs] = useState(() => workout.map((exercise) => ({
    completed: Array(exercise.sets || 3).fill(false),
    reps: Array(exercise.sets || 3).fill(exercise.reps || ''),
    weights: Array(exercise.sets || 3).fill('')
  })));

  const exercise = workout[index];
  const displayExercise = localizeExercise(exercise, locale);
  const setCount = exercise.sets || 3;
  const timer = useWorkoutTimer(isTabataMode ? tabataWorkSeconds : (exercise.restSeconds || 60));
  const totalSets = workout.reduce((sum, item) => sum + (item.sets || 3), 0);
  const doneSets = logs.reduce((sum, item) => sum + item.completed.filter(Boolean).length, 0);
  const allDone = doneSets === totalSets;
  const progress = totalSets ? (doneSets / totalSets) * 100 : 0;
  const completedForExercise = logs[index].completed.filter(Boolean).length;
  const nextSetIndex = logs[index].completed.findIndex((completed) => !completed);
  const displayedSetIndex = nextSetIndex === -1 ? setCount - 1 : nextSetIndex;
  const currentReps = logs[index].reps[displayedSetIndex] || displayExercise.reps || '—';
  const currentWeight = logs[index].weights[displayedSetIndex];
  const videoUrl = exercise.videoUrl || (/\.(mp4|webm|ogg)(?:[?#].*)?$/i.test(exercise.demoUrl || '') ? exercise.demoUrl : '');
  const imageUrl = exercise.imageUrl || (exercise.demoUrl && !videoUrl ? exercise.demoUrl : '');
  const exerciseEmoji = exercise.type === 'cardio' ? '⚡' : exercise.type === 'core' ? '🧘' : '🏋️';

  const playTone = (frequencies = [520]) => {
    if (!soundEnabled || typeof window === 'undefined') return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      const context = audioContextRef.current || new AudioContextClass();
      audioContextRef.current = context;
      if (context.state === 'suspended') context.resume();
      frequencies.forEach((frequency, position) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const startAt = context.currentTime + position * 0.13;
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

  const playWhistle = (_kind = 'end', force = false) => {
    if ((!soundEnabled && !force) || typeof window === 'undefined') return;
    try {
      const source = customSoundUrl || DEFAULT_WHISTLE_URL;
      const audio = whistleAudioRef.current || new Audio(source);
      whistleAudioRef.current = audio;
      if (audio.getAttribute('src') !== source) audio.src = source;
      audio.preload = 'auto';
      audio.volume = 0.9;
      audio.pause();
      audio.currentTime = 0;
      const playback = audio.play();
      playback?.catch(() => {
        // La lecture automatique peut être bloquée avant la première interaction.
      });
    } catch {
      // Le navigateur peut bloquer ou ne pas prendre en charge le fichier audio.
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

  const speak = (message) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = locale === 'es' ? 'es-ES' : locale === 'en' ? 'en-GB' : 'fr-FR';
    window.speechSynthesis.speak(utterance);
  };

  const finishSession = (logsToSave = logs) => {
    const completedCount = logsToSave.reduce((sum, item) => sum + item.completed.filter(Boolean).length, 0);
    onFinish?.({
      startedAt,
      totalSets,
      doneSets: completedCount,
      allDone: completedCount === totalSets,
      exercises: workout.map((item, exerciseIndex) => ({
        id: item.id,
        name: item.name,
        muscleGroup: item.muscleGroup,
        completedSets: logsToSave[exerciseIndex].completed.filter(Boolean).length,
        totalSets: logsToSave[exerciseIndex].completed.length,
        sets: logsToSave[exerciseIndex].completed.map((completed, setIndex) => ({
          completed,
          reps: logsToSave[exerciseIndex].reps[setIndex],
          weight: logsToSave[exerciseIndex].weights[setIndex]
        }))
      }))
    });
  };

  const move = (delta, autoStart = false) => {
    const nextIndex = Math.min(workout.length - 1, Math.max(0, index + delta));
    if (nextIndex === index) return;
    setEditorOpen(false);
    setInstructionsOpen(false);
    setDemoOpen(false);
    setManualPhase('work');
    setWorkoutPhase('work');
    setIndex(nextIndex);
    setImageFailed(false);
    handledExpiryRef.current = '';
    autoStartNextRef.current = autoStart;
    if (isTabataMode && autoStart) setTabataPhase('work');
    else setTabataPhase('idle');
    speak(t('Exercice suivant : ', locale) + localizeExercise(workout[nextIndex], locale).name);
  };

  const markSetComplete = () => {
    if (nextSetIndex === -1) return;
    const updatedLogs = logs.map((log, i) => i === index
      ? { ...log, completed: log.completed.map((value, j) => j === nextSetIndex ? true : value) }
      : log
    );
    setLogs(updatedLogs);
    return updatedLogs;
  };

  const startTabata = () => {
    unlockAudio();
    setTabataPhase('work');
    handledExpiryRef.current = '';
    previousRemainingRef.current = tabataWorkSeconds;
    timer.start(tabataWorkSeconds);
    playWhistle('start');
    speak(t('EFFORT', locale));
  };

  const handleManualAction = () => {
    unlockAudio();
    if (nextSetIndex === -1) {
      if (index === workout.length - 1) finishSession();
      else move(1);
      return;
    }
    const updatedLogs = markSetComplete();
    if (completedForExercise + 1 < setCount) {
      setManualPhase('rest');
      previousRemainingRef.current = (exercise.restSeconds || 60) + 1;
      timer.start(exercise.restSeconds || 60);
      playWhistle('start');
      if (voiceEnabled) speak(t('Série terminée. Temps de repos.', locale));
    } else {
      setManualPhase('work');
      timer.reset(0);
      speak(index === workout.length - 1
        ? t('Dernier exercice terminé.', locale)
        : t('Exercice terminé. Passe au suivant.', locale));
      // L'utilisateur choisit quand passer à l'exercice suivant.
      if (updatedLogs) setLogs(updatedLogs);
    }
  };

  const toggleSound = () => {
    if (!soundEnabled) unlockAudio();
    const next = !soundEnabled;
    setSoundEnabled(next);
    onUpdateProfile?.({ ...profile, tabataSoundEnabled: next });
  };

  const handleSoundFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const supportedType = file.type.startsWith('audio/') || /\.(mp3|wav|m4a|aac|ogg|opus|webm)$/i.test(file.name);
    if (!supportedType) {
      setSoundError(t('Choisis un fichier audio MP3, WAV, M4A ou OGG.', locale));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setSoundError(t('Le fichier audio doit faire 10 Mo maximum.', locale));
      return;
    }

    try {
      await saveWorkoutSound(file, file.name);
      const url = URL.createObjectURL(file);
      if (customSoundUrlRef.current) URL.revokeObjectURL(customSoundUrlRef.current);
      customSoundUrlRef.current = url;
      setCustomSoundUrl(url);
      setCustomSoundName(file.name);
      setSoundError('');
    } catch (error) {
      setSoundError(t(error?.message || 'Impossible d’enregistrer ce son sur cet appareil.', locale));
    }
  };

  const restoreDefaultSound = async () => {
    try {
      await deleteWorkoutSound();
      if (customSoundUrlRef.current) URL.revokeObjectURL(customSoundUrlRef.current);
      customSoundUrlRef.current = null;
      setCustomSoundUrl(null);
      setCustomSoundName('');
      setSoundError('');
    } catch (error) {
      setSoundError(t(error?.message || 'Impossible de restaurer le sifflet de football.', locale));
    }
  };

  const previewWhistle = () => {
    unlockAudio();
    playWhistle('preview', true);
  };

  const toggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    if (next && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(t('Guidage vocal activé.', locale));
      utterance.lang = locale === 'es' ? 'es-ES' : locale === 'en' ? 'en-GB' : 'fr-FR';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } else if (!next && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const updateSet = (field, setIndex, value) => {
    setLogs((previous) => previous.map((log, i) => i === index
      ? { ...log, [field]: log[field].map((current, j) => j === setIndex ? value : current) }
      : log
    ));
  };

  const updateProfile = (changes) => {
    onUpdateProfile?.({ ...profile, ...changes });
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

  useEffect(() => {
    let active = true;
    loadWorkoutSound()
      .then((record) => {
        if (!active || !record?.blob) return;
        const url = URL.createObjectURL(record.blob);
        customSoundUrlRef.current = url;
        setCustomSoundUrl(url);
        setCustomSoundName(record.name || t('Son personnalisé', locale));
      })
      .catch((error) => {
        if (active) setSoundError(t(error?.message || 'Le son enregistré sur cet appareil n’a pas pu être chargé.', locale));
      });

    return () => {
      active = false;
      if (customSoundUrlRef.current) URL.revokeObjectURL(customSoundUrlRef.current);
      if (whistleAudioRef.current) {
        whistleAudioRef.current.pause();
        whistleAudioRef.current.src = '';
      }
    };
  }, []);

  useEffect(() => {
    if (!whistleAudioRef.current) return;
    whistleAudioRef.current.pause();
    whistleAudioRef.current.src = customSoundUrl || DEFAULT_WHISTLE_URL;
    whistleAudioRef.current.load();
  }, [customSoundUrl]);

  useEffect(() => {
    const shouldStartPreparation = index === 0 && !preparationStartedRef.current;
    const initialTimerSeconds = shouldStartPreparation ? preparationSeconds : (isTabataMode ? tabataWorkSeconds : (exercise.restSeconds || 60));
    timer.reset(initialTimerSeconds);
    previousRemainingRef.current = initialTimerSeconds;
    if (shouldStartPreparation) {
      preparationStartedRef.current = true;
      setWorkoutPhase('preparation');
      timer.start(preparationSeconds);
      speak(t('Préparation. Premier exercice : ', locale) + localizeExercise(workout[0], locale).name);
    } else {
      setWorkoutPhase('work');
    }
    if (autoStartNextRef.current && isTabataMode) {
      autoStartNextRef.current = false;
      timer.start(tabataWorkSeconds);
      playWhistle('start');
    }
    setImageFailed(false);
    setManualPhase('work');
    setDemoOpen(false);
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
    if (workoutPhase === 'preparation' && previous !== null && previous > 0 && timer.remaining === 0) {
      setWorkoutPhase('work');
      playWhistle('end');
      if (isTabataMode) {
        setTabataPhase('work');
        timer.start(tabataWorkSeconds);
        previousRemainingRef.current = tabataWorkSeconds;
        speak(t('EFFORT', locale));
      } else {
        timer.reset(exercise.restSeconds || 60);
        previousRemainingRef.current = exercise.restSeconds || 60;
        speak(t('Préparation terminée. À toi de jouer.', locale));
      }
    } else if (!isTabataMode && workoutPhase === 'work' && manualPhase === 'rest' && previous !== null && previous > 0 && timer.remaining === 0) {
      setManualPhase('work');
      playWhistle('end');
      speak(t('Repos terminé. À toi de jouer.', locale));
    } else if (!isTabataMode && timer.running && previous !== null && previous > 10 && timer.remaining <= 10 && timer.remaining > 0) {
      playTone([520]);
      speak(t('Plus que dix secondes.', locale));
    }
    previousRemainingRef.current = timer.remaining;
  }, [timer.remaining, timer.running, isTabataMode, workoutPhase, manualPhase, soundEnabled, voiceEnabled, locale]);

  useEffect(() => {
    if (!isTabataMode || timer.running || timer.remaining !== 0 || !['work', 'rest'].includes(tabataPhase)) return;
    const expiryKey = index + '-' + tabataPhase;
    if (handledExpiryRef.current === expiryKey) return;
    handledExpiryRef.current = expiryKey;

    if (tabataPhase === 'work') {
      const updatedLogs = markSetComplete();
      playWhistle('end');
      if (voiceEnabled) speak(t('Série terminée. Temps de repos.', locale));
      if (completedForExercise + 1 < setCount) {
        setTabataPhase('rest');
        handledExpiryRef.current = '';
        timer.start(tabataRestSeconds);
        previousRemainingRef.current = tabataRestSeconds;
      } else if (index < workout.length - 1) {
        move(1, true);
      } else if (updatedLogs) {
        finishSession(updatedLogs);
      }
    } else {
      setTabataPhase('work');
      handledExpiryRef.current = '';
      timer.start(tabataWorkSeconds);
      previousRemainingRef.current = tabataWorkSeconds;
      playWhistle('start');
      speak(t('EFFORT', locale));
    }
  }, [isTabataMode, timer.running, timer.remaining, tabataPhase, index, completedForExercise, setCount, tabataRestSeconds, tabataWorkSeconds, logs]);

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const format = (seconds) => String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  const mainLabel = nextSetIndex !== -1
    ? t('SÉRIE TERMINÉE', locale)
    : index === workout.length - 1
      ? (allDone ? t('TERMINER LA SÉANCE', locale) : t('ENREGISTRER LA SÉANCE', locale))
      : t('EXERCICE SUIVANT', locale);
  const timerWord = workoutPhase === 'preparation'
    ? 'PREPARATION'
    : isTabataMode
      ? (tabataPhase === 'rest' ? 'REST' : 'WORK')
      : (manualPhase === 'rest' ? 'REST' : 'WORK');
  const phaseLabel = locale === 'fr'
    ? (timerWord === 'PREPARATION' ? 'PRÉPARATION' : timerWord === 'WORK' ? 'WORK' : 'REPOS')
    : locale === 'es'
      ? (timerWord === 'PREPARATION' ? 'PREPARACIÓN' : timerWord === 'WORK' ? 'TRABAJO' : 'DESCANSO')
      : timerWord;
  const timerDuration = workoutPhase === 'preparation'
    ? preparationSeconds
    : isTabataMode
      ? (tabataPhase === 'rest' ? tabataRestSeconds : tabataWorkSeconds)
      : (manualPhase === 'rest' ? (exercise.restSeconds || 60) : 0);
  const timerProgress = timerDuration > 0
    ? Math.max(0, Math.min(1, 1 - (timer.remaining / timerDuration)))
    : 0;
  const ringCircumference = 2 * Math.PI * 112;
  const ringOffset = ringCircumference * (1 - timerProgress);

  const estimatedRemainingSeconds = (() => {
    let estimate = 0;
    if (isTabataMode) {
      if (tabataPhase === 'rest') estimate += timer.remaining;
      logs.forEach((log, exerciseIndex) => {
        const plannedSetCount = log.completed.length;
        log.completed.forEach((done, setIndex) => {
          if (done) return;
          const isCurrentWork = exerciseIndex === index && tabataPhase === 'work' && setIndex === nextSetIndex;
          estimate += isCurrentWork ? timer.remaining : tabataWorkSeconds;
          if (setIndex < plannedSetCount - 1) estimate += tabataRestSeconds;
        });
      });
    } else {
      if (manualPhase === 'rest') estimate += timer.remaining;
      logs.forEach((log, exerciseIndex) => {
        const plannedExercise = workout[exerciseIndex];
        const rest = Math.max(0, Number(plannedExercise.restSeconds) || 60);
        log.completed.forEach((done, setIndex) => {
          if (!done && setIndex < log.completed.length - 1) estimate += rest;
        });
      });
    }
    return Math.max(0, Math.round(estimate));
  })();

  const saveSeriesSettings = () => {
    const nextSoundEnabled = profile?.tabataSoundEnabled === undefined && !showSetCompleteButton
      ? true
      : soundEnabled;
    updateProfile({
      showSetCompleteButton,
      tabataWorkSeconds: Math.max(5, Math.min(300, Number(profile?.tabataWorkSeconds) || 20)),
      tabataRestSeconds: Math.max(0, Math.min(180, Number(profile?.tabataRestSeconds ?? 10) || 0)),
      tabataSoundEnabled: nextSoundEnabled
    });
    setSoundEnabled(nextSoundEnabled);
    setEditorOpen(false);
  };

  return (
    <div className="player-overlay workout-player-v2">
      <div className="player-shell">
        <header className="player-header">
          <button className="icon-btn" onClick={onClose} aria-label={t('Quitter la séance', locale)}><X /></button>
          <div className="player-heading-copy">
            <small>{t('SESSION EN COURS', locale)}</small>
            <strong>{t('Entraînement', locale)}</strong>
          </div>
          <div className="player-count">{index + 1}<span> / {workout.length}</span></div>
          <div className="player-tools">
            {index > 0 && <button className="player-tool" onClick={() => move(-1)} aria-label={t('Exercice précédent', locale)} title={t('Exercice précédent', locale)}><ChevronLeft size={17} /></button>}
            <button className={'player-tool ' + (soundEnabled ? 'is-active' : '')} onClick={toggleSound} aria-label={soundEnabled ? t('Désactiver les sons', locale) : t('Activer les sons', locale)} title={t('Alertes sonores', locale)}>
              {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            <button className={'player-tool ' + (voiceEnabled ? 'is-active' : '')} onClick={toggleVoice} aria-label={voiceEnabled ? t('Désactiver le guidage vocal', locale) : t('Activer le guidage vocal', locale)} title={t('Guidage vocal', locale)}>
              <span className="voice-tool-label">{t('VOIX', locale)}</span>
            </button>
            <button className="player-tool fullscreen-tool" onClick={toggleFullscreen} aria-label={isFullscreen ? t('Quitter le plein écran', locale) : t('Passer en plein écran', locale)} title={t('Plein écran', locale)}>
              {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
          </div>
        </header>
        <div className="player-progress"><div style={{ width: progress + '%' }} /></div>

        <section className="workout-phase-heading">
          <span>{isTabataMode ? 'TABATA' : t('ENTRAÎNEMENT', locale)}</span>
          <strong className={'workout-phase-word phase-' + timerWord.toLowerCase()}>{phaseLabel}</strong>
          <button type="button" className="player-exercise-link" onClick={() => setDemoOpen(true)} aria-label={t('Ouvrir la démonstration de l’exercice', locale)}>
            <span>{displayExercise.name}</span>
            <small>{t('Voir la démonstration', locale)} <Play size={12} /></small>
          </button>
        </section>

        <section className={'focus-rest-panel phase-' + timerWord.toLowerCase()}>
          <svg className="timer-progress-ring" viewBox="0 0 250 250" aria-hidden="true">
            <circle className="timer-ring-track" cx="125" cy="125" r="112" />
            <circle
              className="timer-ring-progress"
              cx="125" cy="125" r="112"
              style={{ strokeDasharray: ringCircumference, strokeDashoffset: ringOffset }}
            />
          </svg>
          <div className="timer-ring-content">
            <div className="timer-display" aria-live="off">
              {workoutPhase === 'preparation' || isTabataMode || manualPhase === 'rest' ? format(timer.remaining) : '00:00'}
            </div>
            {workoutPhase === 'preparation' ? (
              <div className="timer-ring-action">
                <button className="timer-ring-button" onClick={() => {
                  if (timer.running) timer.pause();
                  else { unlockAudio(); timer.start(); }
                }}>
                  {timer.running ? <Pause size={15} /> : <Play size={15} />}
                  {timer.running ? t('Pause', locale) : t('Reprendre', locale)}
                </button>
              </div>
            ) : isTabataMode ? (
              <div className="timer-ring-action">
                {tabataPhase === 'idle' ? (
                  <button className="timer-ring-button" onClick={startTabata}><Play size={15} /> {t('Démarrer Tabata', locale)}</button>
                ) : (
                  <button className="timer-ring-button" onClick={() => {
                    if (timer.running) timer.pause();
                    else { unlockAudio(); timer.start(); }
                  }}>
                    {timer.running ? <Pause size={15} /> : <Play size={15} />}
                    {timer.running ? t('Pause', locale) : t('Reprendre', locale)}
                  </button>
                )}
              </div>
            ) : manualPhase === 'rest' ? (
              <div className="timer-ring-action timer-ring-rest-controls">
                <button className="timer-ring-button" onClick={() => {
                  if (timer.running) timer.pause();
                  else { unlockAudio(); timer.start(); }
                }}>
                  {timer.running ? <Pause size={15} /> : <Play size={15} />}
                  {timer.running ? t('Pause', locale) : t('Reprendre', locale)}
                </button>
                <button className="timer-ring-skip" onClick={() => timer.reset(0)}><SkipForward size={14} /> {t('Passer', locale)}</button>
              </div>
            ) : (
              <div className="timer-ring-action">
                <button className="timer-ring-button timer-set-complete" onClick={handleManualAction}>
                  <Check size={16} /> {mainLabel}
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="sets-summary workout-live-stats">
          <div className="workout-live-stat">
            <strong>{doneSets + (nextSetIndex !== -1 ? 1 : 0)}/{totalSets}</strong>
            <span>{t('SÉRIES', locale)}</span>
          </div>
          <div className="workout-live-stat">
            <strong>{index + 1}/{workout.length}</strong>
            <span>{t('EXERCICES', locale)}</span>
          </div>
          <div className="workout-live-stat">
            <strong>{format(estimatedRemainingSeconds)}</strong>
            <span>{isTabataMode ? t('TEMPS RESTANT ESTIMÉ', locale) : t('REPOS RESTANT ESTIMÉ', locale)}</span>
          </div>
        </section>

        {demoOpen && (
          <div className="demo-modal-backdrop" role="presentation" onClick={() => setDemoOpen(false)}>
            <section className="demo-modal" role="dialog" aria-modal="true" aria-labelledby="exercise-demo-title" onClick={(event) => event.stopPropagation()}>
              <header className="demo-modal-header">
                <div><span>{t('DÉMONSTRATION', locale)}</span><h2 id="exercise-demo-title">{displayExercise.name}</h2></div>
                <button type="button" className="demo-modal-done" onClick={() => setDemoOpen(false)} aria-label={t('Fermer la démonstration', locale)}><Check size={19} /></button>
              </header>
              <div className="demo-modal-media">
                {videoUrl && !imageFailed ? (
                  <video key={videoUrl} className="exercise-media" src={videoUrl} controls autoPlay muted loop playsInline onError={() => setImageFailed(true)} />
                ) : imageUrl && !imageFailed ? (
                  <img className="exercise-media" src={imageUrl} alt={displayExercise.name} onError={() => setImageFailed(true)} />
                ) : (
                  <div className="exercise-placeholder">
                    <span className="exercise-emoji">{exerciseEmoji}</span>
                    <span className="visual-tag">{t('DÉMONSTRATION À VENIR', locale)}</span>
                  </div>
                )}
              </div>
              <p className="demo-modal-note">{displayExercise.muscleGroup}</p>
            </section>
          </div>
        )}

        {instructionsOpen && (
          <div className="set-editor-backdrop" role="presentation" onClick={() => setInstructionsOpen(false)}>
            <section className="set-editor instructions-editor" role="dialog" aria-modal="true" aria-labelledby="exercise-instructions-title" onClick={(event) => event.stopPropagation()}>
              <header><div><span>{t('TECHNIQUE & CONSEILS', locale)}</span><h2 id="exercise-instructions-title">{displayExercise.name}</h2></div>
                <button className="icon-btn" onClick={() => setInstructionsOpen(false)} aria-label={t('Fermer', locale)}><X size={18} /></button>
              </header>
              {displayExercise.instructions?.length ? <ol className="exercise-instructions-list">{displayExercise.instructions.map((step, i) => <li key={i}>{step}</li>)}</ol> : <p className="instructions-empty">{t('Aucune consigne détaillée n’est renseignée pour cet exercice.', locale)}</p>}
              {displayExercise.tips && <p className="exercise-tip"><strong>{t('Conseil', locale)}</strong>{displayExercise.tips}</p>}
              <button className="primary-btn editor-done-button" onClick={() => setInstructionsOpen(false)}>{t('Compris', locale)}</button>
            </section>
          </div>
        )}

        {editorOpen && (
          <div className="set-editor-backdrop" role="presentation" onClick={() => setEditorOpen(false)}>
            <section className="set-editor" role="dialog" aria-modal="true" aria-labelledby="set-editor-title" onClick={(event) => event.stopPropagation()}>
              <header><div><span>{t('PERSONNALISER', locale)}</span><h2 id="set-editor-title">{t('Personnaliser tes séries', locale)}</h2></div>
                <button className="icon-btn" onClick={() => setEditorOpen(false)} aria-label={t('Fermer', locale)}><X size={18} /></button>
              </header>
              <div className="set-editor-list">
                {logs[index].completed.map((done, i) => (
                  <div className="set-editor-row" key={i}>
                    <span className="set-editor-number">{i + 1}{done ? <Check size={14} /> : null}</span>
                    <label>{t('Répétitions', locale)}<input value={logs[index].reps[i]} onChange={(event) => updateSet('reps', i, event.target.value)} /></label>
                    <label>{t('Charge (kg)', locale)}<input inputMode="decimal" placeholder="—" value={logs[index].weights[i]} onChange={(event) => updateSet('weights', i, event.target.value)} /></label>
                  </div>
                ))}
              </div>
              <div className="set-mode-settings">
                <label className="set-mode-toggle">
                  <input type="checkbox" checked={showSetCompleteButton} onChange={(event) => {
                    const next = event.target.checked;
                    updateProfile({ showSetCompleteButton: next });
                    setTabataPhase('idle');
                    timer.reset(next ? (exercise.restSeconds || 60) : tabataWorkSeconds);
                    handledExpiryRef.current = '';
                  }} />
                  <span><strong>{t('Bouton « Série terminée »', locale)}</strong><small>{t('Afficher le bouton de validation manuelle', locale)}</small></span>
                </label>
                <div className="workout-sound-settings">
                  <div className="workout-sound-heading">
                    <FileAudio size={16} />
                    <strong>{t('Son des alertes', locale)}</strong>
                  </div>
                  <div className="workout-sound-current">
                    <span>{t('Son utilisé', locale)}</span>
                    <strong>{customSoundName || t('Sifflet de football (par défaut)', locale)}</strong>
                  </div>
                  <input
                    ref={soundFileInputRef}
                    className="workout-sound-file-input"
                    type="file"
                    accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.opus"
                    onChange={handleSoundFileChange}
                    aria-label={t('Choisir un fichier audio depuis le téléphone', locale)}
                  />
                  <div className="workout-sound-actions">
                    <button type="button" className="workout-sound-choose" onClick={() => soundFileInputRef.current?.click()}>
                      <Upload size={14} /> {t('Choisir un son', locale)}
                    </button>
                    <button type="button" className="workout-sound-preview" onClick={previewWhistle}>
                      <Play size={14} /> {t('Écouter', locale)}
                    </button>
                    {customSoundUrl && (
                      <button type="button" className="workout-sound-reset" onClick={restoreDefaultSound}>
                        {t('Sifflet par défaut', locale)}
                      </button>
                    )}
                  </div>
                  <small>{t('MP3, WAV, M4A ou OGG · 10 Mo max. Conservé uniquement sur cet appareil.', locale)}</small>
                  {soundError && <p className="workout-sound-error" role="alert">{soundError}</p>}
                </div>
                {!showSetCompleteButton && (
                  <div className="tabata-settings-fields">
                    <p>{t('Mode Tabata automatique', locale)}</p>
                    <label>{t('Durée d’effort (secondes)', locale)}
                      <input type="number" min="5" max="300" value={tabataWorkSeconds} onChange={(event) => updateProfile({ tabataWorkSeconds: Math.max(5, Math.min(300, Number(event.target.value) || 20)) })} />
                    </label>
                    <label>{t('Durée de repos (secondes)', locale)}
                      <input type="number" min="0" max="180" value={tabataRestSeconds} onChange={(event) => updateProfile({ tabataRestSeconds: Math.max(0, Math.min(180, Number(event.target.value) || 0)) })} />
                    </label>
                    <small>{t('Chaque intervalle d’effort valide automatiquement une série. Le sifflet signale les transitions.', locale)}</small>
                  </div>
                )}
              </div>
              <button className="primary-btn editor-done-button" onClick={saveSeriesSettings}>{t('Enregistrer', locale)}</button>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
