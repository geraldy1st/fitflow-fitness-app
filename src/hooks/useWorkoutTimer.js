import { useEffect, useRef, useState } from 'react';

export function useWorkoutTimer(initialSeconds = 60) {
  const [remaining, setRemaining] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const [runVersion, setRunVersion] = useState(0);
  const endAt = useRef(null);

  useEffect(() => {
    if (!running) return undefined;

    endAt.current = Date.now() + remaining * 1000;
    const intervalId = window.setInterval(() => {
      const next = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      setRemaining(next);

      if (next === 0) {
        setRunning(false);
        try {
          window.navigator.vibrate?.([180, 100, 180]);
        } catch {
          // Vibration non prise en charge.
        }
      }
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [running, runVersion]);

  const start = (seconds = null) => {
    if (Number.isFinite(seconds)) setRemaining(Math.max(0, seconds));
    else if (remaining <= 0) setRemaining(initialSeconds);
    setRunVersion((version) => version + 1);
    setRunning(true);
  };
  const pause = () => setRunning(false);
  const reset = (seconds = initialSeconds) => {
    setRunning(false);
    setRemaining(Math.max(0, seconds));
  };
  const adjust = (delta) => {
    setRunning(false);
    setRemaining((current) => Math.max(0, current + delta));
  };

  return { remaining, running, start, pause, reset, adjust };
}
