import { h, button } from '../core/dom.js';
import { blocksFor, tooBig } from '../rules/week.js';
import { change } from './state.js';

export function goalCard(ctx, goal) {
  const finished = blocksFor(ctx.store.data.blocks, goal.id);
  const meter = h('progress', { max: goal.estimate, value: Math.min(finished, goal.estimate), 'aria-label': `Blocks for ${goal.title}` });
  const tick = (text, checked, fn) => {
    const box = h('input', {
      type: 'checkbox', checked,
      onchange: async () => {
        await change(ctx, goal.id, (g) => fn(g, box.checked));
        ctx.rerender();
      },
    });
    return h('label', { class: 'check' }, box, ` ${text}`);
  };
  return h('li', { class: `card goal${goal.done ? ' done' : ''}` },
    h('h3', null, goal.title),
    goal.doneWhen && h('p', { class: 'hint' }, `Done when ${goal.doneWhen}`),
    h('p', null, `${finished} of ${goal.estimate} blocks`), meter,
    tooBig(goal) && h('p', { class: 'note warn' }, 'Is this too big, or not really wanted?'),
    goal.tasks.map((task) => tick(task.text, task.done, (g, on) => { g.tasks.find((t) => t.id === task.id).done = on; })),
    tick('Goal done', goal.done, (g, on) => { g.done = on; }),
    h('a', { class: 'btn', href: `#/plan/${goal.id}` }, 'Edit'));
}
