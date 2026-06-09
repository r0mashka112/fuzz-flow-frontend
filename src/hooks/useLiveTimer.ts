import { useEffect, useState } from 'react';

export const useLiveTimer = (active: boolean): number => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) {
      return;
    }

    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [active]);

  return now;
};

export const formatElapsed = (startedAt: string | null, now: number): string => {
  if (!startedAt) {
    return '—';
  }

  const startMs = new Date(startedAt).getTime();
  const elapsedSeconds = Math.max(0, Math.floor((now - startMs) / 1000));

  const hours = Math.floor(elapsedSeconds / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;

  if (hours > 0) {
    return `${hours} h ${minutes} min`;
  }

  if (minutes > 0) {
    return `${minutes} min ${seconds} s`;
  }

  return `${seconds} s`;
};
