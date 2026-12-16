import { useEffect, useState } from 'react';

type Listener = (now: number) => void;

const listeners: Set<Listener> = new Set();
let intervalId: number | null = null;
let timeoutId: number | null = null;

const emit = () => {
  const now = Date.now();
  listeners.forEach((listener) => listener(now));
};

const startTicking = () => {
  if (intervalId !== null || timeoutId !== null) return;
  // Align the first tick with the wall clock so displays never show a stale value.
  timeoutId = window.setTimeout(() => {
    timeoutId = null;
    emit();
    intervalId = window.setInterval(emit, 1000);
  }, 1000 - (Date.now() % 1000));
};

const stopTicking = () => {
  if (timeoutId !== null) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
};

const subscribe = (listener: Listener): (() => void) => {
  listeners.add(listener);
  startTicking();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stopTicking();
  };
};

const bucket = (time: number, stepMs: number) => Math.floor(time / stepMs) * stepMs;

/**
 * Single shared ticker for every time-based widget. Components pick their own
 * resolution: 60000 for minute precision, 1000 only when seconds are shown.
 */
export const useNow = (stepMs = 1000): number => {
  const [now, setNow] = useState(() => bucket(Date.now(), stepMs));

  useEffect(() => {
    setNow(bucket(Date.now(), stepMs));
    return subscribe((time) => {
      const next = bucket(time, stepMs);
      setNow((prev) => (prev === next ? prev : next));
    });
  }, [stepMs]);

  return now;
};
