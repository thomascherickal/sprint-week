import { addDays, dayOf, weekOf } from '../rules/dates.js';
import { PAST_GOALS } from './sample-goals.js';
import { REVIEWS, CHECKINS } from './sample-reviews.js';

export function sample(now) {
  const today = dayOf(now);
  const week = weekOf(today, 1);
  const back = (n) => addDays(week, -7 * n);
  const tag = { updatedAt: now, sample: true };
  const goal = (id, w, title, doneWhen, estimate, done = false, carried = 0) =>
    ({ id, week: w, title, doneWhen, estimate, done, carried, tasks: [], ...tag });
  const blocks = [];
  const block = (goalId, w, day, counts = true) =>
    blocks.push({ id: `sample-b${blocks.length}`, week: w, day, goalId, taskId: '', minutes: counts ? 25 : 15, counts, ...tag });
  const rewrite = goal('sample-g1', week, 'Rewrite the headline and About section', 'both are live', 4);
  rewrite.tasks = [{ id: 't1', text: 'Draft three headlines', done: true }, { id: 't2', text: 'Ask a friend to read it', done: false }];
  const goals = [rewrite, goal('sample-g2', week, 'Finish one case study', 'it is on my site', 6),
    goal('sample-g3', week, 'Send five warm messages', 'five are sent', 2),
    goal('sample-g4', back(1), 'Count twenty postings', 'the tally is done', 5, true)];
  ['sample-g1', 'sample-g1', 'sample-g1', 'sample-g2', 'sample-g2'].forEach((g) => block(g, week, today));
  [0, 1, 2, 3].forEach((d) => block('sample-g4', back(1), addDays(back(1), d)));
  PAST_GOALS.forEach(([n, title, doneWhen, estimate, logged, done, carried, stopped = 0], i) => {
    const g = goal(`sample-g${i + 5}`, back(n), title, doneWhen, estimate, done, carried);
    goals.push(g);
    for (let k = 0; k < logged + stopped; k += 1) block(g.id, g.week, addDays(g.week, (i + k) % 5), k < logged);
  });
  goals.find((g) => g.title === 'Rehearse five proof stories').tasks = ['Outage at 2 a.m.', 'Cutting build time in half', 'The migration I pushed back on', 'Mentoring a new hire', 'A launch that slipped']
    .map((text, i) => ({ id: `t${i + 1}`, text, done: true }));
  return {
    goals,
    weeks: REVIEWS.map(([n, worked, didNot, stop, later]) => ({ id: back(n), later, review: { worked, didNot, stop }, ...tag })),
    blocks,
    checkins: CHECKINS.map(([n, moved, blocker, next, energy]) => ({ id: addDays(today, -n), moved, blocker, next, energy, ...tag })),
  };
}
