import { addDays, dayOf, weekOf } from '../rules/dates.js';

export function sample(now) {
  const today = dayOf(now);
  const week = weekOf(today, 1);
  const last = addDays(week, -7);
  const tag = { updatedAt: now, sample: true };
  const goal = (id, w, title, doneWhen, estimate, done = false, carried = 0) =>
    ({ id, week: w, title, doneWhen, estimate, done, carried, tasks: [], ...tag });
  const block = (i, goalId, w) => ({ id: `sample-b${i}`, week: w, day: w === week ? today : w, goalId, taskId: '', minutes: 25, counts: true, ...tag });
  const rewrite = goal('sample-g1', week, 'Rewrite the headline and About section', 'both are live', 4);
  rewrite.tasks = [{ id: 't1', text: 'Draft three headlines', done: true }, { id: 't2', text: 'Ask a friend to read it', done: false }];
  return {
    goals: [rewrite, goal('sample-g2', week, 'Finish one case study', 'it is on my site', 6),
      goal('sample-g3', week, 'Send five warm messages', 'five are sent', 2),
      goal('sample-g4', last, 'Count twenty postings', 'the tally is done', 5, true)],
    weeks: [{ id: last, later: [], review: { worked: 'Mornings.', didNot: 'Late applying.', stop: 'Refreshing job boards.' }, ...tag }],
    blocks: [...['sample-g1', 'sample-g1', 'sample-g1', 'sample-g2', 'sample-g2'].map((g, i) => block(i, g, week)),
      ...[5, 6, 7, 8].map((i) => block(i, 'sample-g4', last))],
    checkins: [{ id: addDays(today, -1), moved: 'Drafted the headline.', blocker: 'No case study yet.', next: 'Send the draft to Sam.', energy: 'steady', ...tag }],
  };
}
