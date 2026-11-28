// Active time of one test: wall time minus pauses. Pure; pass `now` (performance.now()).
export interface Clock {
  startedAt: number;
  pausedAt: number | null; // set while paused
  pausedTotal: number; // ms spent paused before the current pause
}

export const startClock = (now: number): Clock => ({ startedAt: now, pausedAt: null, pausedTotal: 0 });

export function pauseClock(c: Clock, now: number): Clock {
  return c.pausedAt === null ? { ...c, pausedAt: now } : c;
}

export function resumeClock(c: Clock, now: number): Clock {
  return c.pausedAt === null ? c : { ...c, pausedAt: null, pausedTotal: c.pausedTotal + (now - c.pausedAt) };
}

export function activeMs(c: Clock, now: number): number {
  const end = c.pausedAt ?? now;
  return Math.max(0, Math.round(end - c.startedAt - c.pausedTotal));
}

export const isPaused = (c: Clock) => c.pausedAt !== null;

