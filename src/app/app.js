import { sample } from './sample.js';
import { todayScreen } from './today.js';
import { planScreen } from './plan.js';
import { reviewScreen } from './review.js';
import { weeksScreen } from './weeks.js';
import { settingsScreen } from './settings.js';

const common = { id: 'str', updatedAt: 'num', sample: { opt: 'bool' } };
const timer = {
  kind: { oneOf: ['focus', 'rest'] }, goalId: 'str', taskId: 'str', startedAt: 'num',
  endsAt: 'num', planned: 'num', leftMs: { opt: 'num' },
};
const goal = {
  ...common, week: 'str', title: 'str', doneWhen: 'str', estimate: 'num', done: 'bool', carried: 'num',
  tasks: { list: { id: 'str', text: 'str', done: 'bool' } },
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
  routes: [
    { path: '', label: 'Today', render: todayScreen },
    { path: 'plan', label: 'Plan', render: planScreen },
    { path: 'review', label: 'Review', render: reviewScreen },
    { path: 'weeks', label: 'Past weeks', render: weeksScreen },
    { path: 'settings', label: 'Settings', render: settingsScreen },
  ],
};
