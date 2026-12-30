import { h, button } from '../core/dom.js';
import { SLOTS, goalsOf } from '../rules/week.js';
import { thisWeek } from './state.js';
import { goalForm } from './goal-form.js';
import { templates } from './templates.js';

export function planScreen(ctx, [editing]) {
  const data = ctx.store.data;
  const week = thisWeek(ctx);
  const goal = data.goals.find((g) => g.id === editing);
  if (goal) return [h('h1', null, 'Plan'), goalForm(ctx, goal.week, goal)];
  const goals = goalsOf(data.goals, week);
  const free = SLOTS - goals.length;
  const later = data.weeks.find((w) => w.id === week)?.later ?? [];
  const drop = async (g) => {
    await ctx.store.update((d) => { d.goals = d.goals.filter((x) => x.id !== g.id); });
    ctx.toast('Goal deleted.', async () => {
      await ctx.store.update((d) => d.goals.push(g));
      ctx.rerender();
    });
    ctx.rerender();
  };
  return [
    h('h1', null, 'Plan'),
    h('p', { class: 'lead' }, `Week of ${week}. ${goals.length} of ${SLOTS} slots used.`),
    h('ul', { class: 'goals' }, goals.map((g) => h('li', { class: 'card goal' }, h('h3', null, g.title),
      h('p', null, `${g.estimate} blocks`),
      h('div', { class: 'row' }, h('a', { class: 'btn', href: `#/plan/${g.id}` }, 'Edit'), button('Delete', () => drop(g), 'danger'))))),
    free > 0 ? goalForm(ctx, week) : h('p', { class: 'note' }, 'Three is the point. Finish or delete one to add another.'),
    templates(ctx, week, Math.max(0, free)),
    later.length > 0 && h('section', { class: 'card' }, h('h2', null, 'Later'), h('ul', null, later.map((t) => h('li', null, t)))),
  ];
}
