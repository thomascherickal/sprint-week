import { h } from '../core/dom.js';
import { emptyState } from '../ui/empty.js';
import { addDays, reviewDue } from '../rules/dates.js';
import { goalsOf, lowRun, totals } from '../rules/week.js';
import { today, thisWeek } from './state.js';
import { timerCard } from './timer-view.js';
import { checkinCard } from './checkin.js';
import { goalCard } from './goal-card.js';

export function todayScreen(ctx) {
  const data = ctx.store.data;
  const day = today(ctx);
  const week = thisWeek(ctx);
  const goals = goalsOf(data.goals, week);
  const one = data.checkins.find((c) => c.id === addDays(day, -1))?.next;
  const t = totals(data, week);
  return [
    h('h1', null, 'Today'),
    one && h('p', { class: 'one' }, h('strong', null, 'Your one thing: '), one),
    lowRun(data.checkins, day) && h('p', { class: 'note' }, 'Three low days in a row. A lighter day is fine.'),
    reviewDue(day, data.settings.weekStart) && h('p', { class: 'note' }, 'It is time for your ', h('a', { href: '#/review' }, 'Friday review'), '.'),
    !goals.length && !data.goals.length && emptyState(ctx, 'Plan five minutes, then start',
      'Pick up to three goals for this week. Three is the point.', 'Plan this week', () => ctx.go('plan')),
    h('div', { class: 'pair' }, timerCard(ctx), checkinCard(ctx)),
    h('h2', null, 'This week'),
    goals.length
      ? [h('p', null, `${t.finished} of ${t.planned} blocks (${t.percent}%).`), h('ul', { class: 'goals' }, goals.map((g) => goalCard(ctx, g)))]
      : h('p', null, 'No goals yet. ', h('a', { href: '#/plan' }, 'Plan this week'), '.'),
  ];
}
