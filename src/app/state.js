import { newId } from '../core/files.js';
import { dayOf, weekOf } from '../rules/dates.js';

export const today = (ctx) => dayOf(ctx.now());
export const thisWeek = (ctx) => weekOf(today(ctx), ctx.store.data.settings.weekStart);

export const makeGoal = (ctx, week, fields) =>
  ({ id: newId(), week, title: '', doneWhen: '', estimate: 4, done: false, carried: 0, tasks: [], updatedAt: ctx.now(), ...fields });

/** Finds or creates the record that holds a week's review and "Later" list. */
export function weekRecord(doc, id, now) {
  let week = doc.weeks.find((w) => w.id === id);
  if (!week) doc.weeks.push((week = { id, later: [], updatedAt: now }));
  return week;
}

export const change = (ctx, goalId, fn) => ctx.store.update((d) => {
  const goal = d.goals.find((g) => g.id === goalId);
  fn(goal);
  goal.updatedAt = ctx.now();
  goal.sample = false;
});
