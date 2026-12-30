import { newId } from '../core/files.js';
import { dayOf, weekOf } from '../rules/dates.js';
import { startTimer, pause, resume, result } from '../rules/timer.js';

/** The check and the write are one transaction, so two tabs cannot both start a timer. */
export async function start(ctx, minutes, kind, goalId, taskId) {
  let started = false;
  await ctx.store.update((d) => {
    started = !d.settings.timer;
    if (started) d.settings.timer = startTimer(ctx.now(), minutes, kind, goalId, taskId);
  });
  if (!started) ctx.toast('A timer is already running.');
}

export const toggle = (ctx) => ctx.store.update((d) => {
  const t = d.settings.timer;
  if (t) d.settings.timer = t.leftMs === null || t.leftMs === undefined ? pause(t, ctx.now()) : resume(t, ctx.now());
});

/** Ends the timer. A focus block is logged to the day it started, never silently. */
export const finish = (ctx, log = true) => ctx.store.update((d) => {
  const t = d.settings.timer;
  if (!t) return;
  d.settings.timer = null;
  const done = result(t, ctx.now());
  if (!log || t.kind !== 'focus' || done.minutes < 1) return;
  const day = dayOf(t.startedAt);
  d.blocks.push({
    id: newId(), week: weekOf(day, d.settings.weekStart), day, goalId: t.goalId, taskId: t.taskId,
    ...done, updatedAt: ctx.now(),
  });
});
