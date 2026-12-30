import { addDays } from './dates.js';

export const SLOTS = 3;
export const TASKS = 7;
export const goalsOf = (goals, week) => goals.filter((g) => g.week === week);
export const blocksFor = (blocks, goalId) => blocks.filter((b) => b.goalId === goalId && b.counts).length;

export function totals({ goals, blocks, checkins }, week) {
  const mine = goalsOf(goals, week);
  const worked = blocks.filter((b) => b.week === week);
  const planned = mine.reduce((sum, g) => sum + g.estimate, 0);
  const finished = worked.filter((b) => b.counts).length;
  return {
    goalsDone: mine.filter((g) => g.done).length,
    goals: mine.length,
    planned,
    finished,
    percent: planned ? Math.round((finished * 100) / planned) : 0,
    minutes: worked.reduce((sum, b) => sum + b.minutes, 0),
    checkins: checkins.filter((c) => c.id >= week && c.id < addDays(week, 7)).length,
  };
}

/** True only when each of the three days up to today was marked low. */
export const lowRun = (checkins, today) =>
  [0, 1, 2].every((back) => checkins.find((c) => c.id === addDays(today, -back))?.energy === 'low');

export const tooBig = (goal) => goal.carried >= 2;

/**
 * Next week's goals from the review choices, never more than three.
 * `choices` maps goal id to 'carry' | 'drop' | 'split'; typed titles fill what is left.
 */
export function nextGoals(unfinished, choices, titles) {
  const out = [];
  for (const goal of unfinished) {
    const choice = choices[goal.id] ?? 'carry';
    const base = { title: goal.title, doneWhen: goal.doneWhen, estimate: goal.estimate, carried: goal.carried + 1 };
    if (choice === 'carry') out.push({ ...base, tasks: goal.tasks.filter((t) => !t.done) });
    if (choice === 'split') {
      const half = Math.max(1, Math.ceil(goal.estimate / 2));
      for (const part of [1, 2]) out.push({ ...base, title: `${goal.title} (part ${part})`, estimate: half, carried: 0, tasks: [] });
    }
  }
  for (const title of titles.map((t) => t.trim()).filter(Boolean)) {
    if (!out.some((g) => g.title === title)) out.push({ title, doneWhen: '', estimate: 4, carried: 0, tasks: [] });
  }
  return out.slice(0, SLOTS);
}

export function markdown(data, week) {
  const t = totals(data, week);
  const review = data.weeks.find((w) => w.id === week)?.review;
  const goals = goalsOf(data.goals, week).map((g) =>
    `- [${g.done ? 'x' : ' '}] ${g.title} (${blocksFor(data.blocks, g.id)} of ${g.estimate} blocks)${g.doneWhen ? `\n  Done when ${g.doneWhen}` : ''}`);
  return [
    `# Week of ${week}`, '',
    `${t.finished} blocks, ${t.minutes} minutes focused, ${t.checkins} check-ins.`, '',
    '## Goals', ...(goals.length ? goals : ['No goals.']),
    ...(review ? ['', '## Review', `**What worked:** ${review.worked}`, `**What did not:** ${review.didNot}`, `**What I will stop:** ${review.stop}`] : []),
    '',
  ].join('\n');
}
