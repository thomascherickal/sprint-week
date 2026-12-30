import { h, button, select, field, fill } from '../core/dom.js';
import { SPRINTS } from '../rules/sprints.js';
import { SLOTS } from '../rules/week.js';
import { makeGoal, weekRecord } from './state.js';

export function templates(ctx, week, free) {
  const items = h('div', { class: 'stack' });
  let boxes = [];
  const choose = (index) => {
    const sprint = SPRINTS[index];
    if (!sprint) return fill(items);
    boxes = sprint.items.map((text) => h('input', { type: 'checkbox', value: text }));
    return fill(items, boxes.map((box, i) => h('label', { class: 'check' }, box, ` ${sprint.items[i]}`)),
      button('Load chosen goals', load, 'primary'));
  };
  async function load() {
    const picked = boxes.filter((b) => b.checked).map((b) => b.value);
    if (!picked.length || picked.length > free) return ctx.toast(free ? `Choose 1 to ${free}.` : 'All three slots are full. Three is the point.');
    const later = boxes.filter((b) => !b.checked).map((b) => b.value);
    await ctx.store.update((d) => {
      d.goals.push(...picked.map((title) => makeGoal(ctx, week, { title })));
      const record = weekRecord(d, week, ctx.now());
      record.later = [...new Set([...record.later, ...later])];
    });
    return ctx.rerender();
  }
  const pick = select('', [['', 'Choose a sprint'], ...SPRINTS.map((s, i) => [i, s.name])], { onchange: (e) => choose(e.target.value) });
  return h('section', { class: 'card' }, h('h2', null, 'The four book sprints'),
    field('Template', pick, `Choose up to ${SLOTS}. The rest go to a Later list.`), items);
}
