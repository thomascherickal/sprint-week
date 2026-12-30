import { sample } from './sample.js';
import { todayScreen } from './today.js';
import { planScreen } from './plan.js';
import { reviewScreen } from './review.js';
import { weeksScreen } from './weeks.js';
import { settingsScreen } from './settings.js';
import { blocksFor } from '../rules/week.js';

const common = { id: 'str', updatedAt: 'num', sample: { opt: 'bool' } };
const timer = {
  kind: { oneOf: ['focus', 'rest'] }, goalId: 'str', taskId: 'str', startedAt: 'num',
  endsAt: 'num', planned: 'num', leftMs: { opt: 'num' },
};
const goal = {
  ...common, week: 'str', title: 'str', doneWhen: 'str', estimate: 'num', done: 'bool', carried: 'num',
  tasks: { list: { id: 'str', text: 'str', done: 'bool' } },
};

const day = (s) => new Date(`${s}T12:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const goalTitle = (b, all) => all.goals.find((g) => g.id === b.goalId).title; // every sample block has its goal
/** The Sample Data tab: goals by week (headed like Past weeks, so they sort), blocks by goal, check-ins by energy, reviews by what was put off. */
const sampleView = {
  sections: [
    { collection: 'goals', title: 'Goals', groupBy: (g) => `Week of ${g.week}`,
      item: (g, all) => ({ title: g.title, lines: [`Done when ${g.doneWhen}`, `${blocksFor(all.blocks, g.id)} of ${g.estimate} blocks${g.done ? ', done' : ''}`, g.carried > 0 && 'Carried over from the week before'],
        tags: g.tasks.map((t) => t.text) }) },
    { collection: 'blocks', title: 'Focus sessions', groupBy: goalTitle,
      item: (b) => ({ title: `${b.minutes} minutes, ${b.counts ? 'finished' : 'stopped early'}`, lines: [day(b.day)] }) },
    { collection: 'checkins', title: 'Check-ins', groupBy: (c) => `Energy ${c.energy}`,
      item: (c) => ({ title: day(c.id), lines: [`Moved: ${c.moved}`, `Blocker: ${c.blocker}`, `Next: ${c.next}`] }) },
    { collection: 'weeks', title: 'Friday reviews', groupBy: (w) => (w.later.length ? 'Some things put off for later' : 'Nothing put off'),
      item: (w) => ({ title: `Week of ${day(w.id)}`, lines: [`Worked: ${w.review.worked}`, `Did not: ${w.review.didNot}`, `Stop: ${w.review.stop}`], tags: w.later }) },
  ],
};

export const app = {
  slug: 'sprint-week',
  name: 'Sprint Week',
  about: 'Plan your job search in weekly sprints: three goals, focused blocks, a one-minute check-in and a Friday review. It goes with Chapter 9 of RECRUITED and its 30-Day Execution Checklist.',
  defaults: { weekStart: 1, focus: 25, rest: 5, long: 15, sound: false, notify: false, timer: null },
  settingsSpec: { weekStart: 'num', focus: 'num', rest: 'num', long: 'num', sound: 'bool', notify: 'bool', timer: { opt: timer } },
  collections: {
    goals: goal,
    weeks: { ...common, later: { list: 'str' }, review: { opt: { worked: 'str', didNot: 'str', stop: 'str' } } },
    blocks: { ...common, week: 'str', day: 'str', goalId: 'str', taskId: 'str', minutes: 'num', counts: 'bool' },
    checkins: { ...common, moved: 'str', blocker: 'str', next: 'str', energy: { oneOf: ['low', 'steady', 'high'] } },
  },
  labels: { goals: 'goals', weeks: 'weeks', blocks: 'focus sessions', checkins: 'check-ins' },
  sample,
  sampleView,
  explain: {
    what: "Sprint Week plans your job search one week at a time: up to three goals, focused 25-minute blocks, a one-minute daily check-in and a short Friday review. There are no streaks, and a missed day resets nothing.",
    steps: [
      "Open Plan and write up to three goals for this week.",
      "On Today, pick one goal and press Start for a focused block. Log the block when it ends.",
      "Answer the one-minute check-in each day: your energy and one line about the day.",
      "On Friday, open Review and answer four questions. Next week's plan is filled in from your answers.",
      "Open Past weeks to see what you finished and what carried over.",
    ],
    preview: "weeks",
  },
  ai: {
    queries: [
      "Help me pick three goals for this week's job search sprint.",
      "Break my main goal into 25-minute focus blocks for today.",
      "Write my Friday review: what went well, what didn't, what's next.",
      "I missed two days this week. How do I get back on track without guilt?",
      "What makes a weekly job search goal specific enough to finish?",
      "Suggest a one-minute check-in question to start each day.",
      "How many applications, messages and practice sessions fit in one week?",
      "Turn last week's review into one change for this week.",
      "What should a job search sprint look like in my first 30 days?",
      "How do I balance learning, applying and networking in one week?",
    ],
  },
  routes: [
    { path: '', label: 'Today', render: todayScreen },
    { path: 'plan', label: 'Plan', render: planScreen },
    { path: 'review', label: 'Review', render: reviewScreen },
    { path: 'weeks', label: 'Past weeks', render: weeksScreen },
    { path: 'settings', label: 'Settings', render: settingsScreen },
  ],
};
