/** A timer is a stored end time, so it is right after sleep, reload or a closed laptop. */
const MINUTE = 60000;

export const clampMinutes = (value, fallback) => {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n > 0 ? Math.min(90, Math.max(5, n)) : fallback;
};

export const startTimer = (now, minutes, kind, goalId = '', taskId = '') =>
  ({ kind, goalId, taskId, startedAt: now, endsAt: now + minutes * MINUTE, planned: minutes * MINUTE, leftMs: null });

export const isPaused = (timer) => timer.leftMs !== null && timer.leftMs !== undefined;
export const left = (timer, now) => (isPaused(timer) ? timer.leftMs : Math.max(0, timer.endsAt - now));
export const isOver = (timer, now) => !isPaused(timer) && now >= timer.endsAt;
export const pause = (timer, now) => ({ ...timer, leftMs: left(timer, now) });
export const resume = (timer, now) => ({ ...timer, endsAt: now + timer.leftMs, leftMs: null });

/** Stopped or finished: the minutes always count, the block only at 80% or more. */
export function result(timer, now) {
  const done = timer.planned - left(timer, now);
  return { minutes: Math.floor(done / MINUTE), counts: done * 5 >= timer.planned * 4 };
}

export function clockText(ms) {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** The long rest follows every fourth block of the day. */
export const restMinutes = (settings, blocksToday) =>
  blocksToday > 0 && blocksToday % 4 === 0 ? settings.long : settings.rest;
