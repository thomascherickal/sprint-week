import { h, field } from '../core/dom.js';
import { newId } from '../core/files.js';
import { TASKS } from '../rules/week.js';
import { makeGoal, change } from './state.js';

/** One form for a new goal or an existing one. Tasks are one per line. */
export function goalForm(ctx, week, goal) {
  const title = h('input', { maxlength: 120, value: goal?.title ?? '' });
  const doneWhen = h('input', { maxlength: 200, value: goal?.doneWhen ?? '' });
  const estimate = h('input', { type: 'number', min: 1, max: 20, inputmode: 'numeric', value: goal?.estimate ?? 4 });
  const tasks = h('textarea', { rows: 4, value: goal?.tasks.map((t) => t.text).join('\n') ?? '' });
  const save = async (event) => {
    event.preventDefault();
    if (!title.value.trim()) return ctx.toast('Give the goal a title.');
    const lines = tasks.value.split('\n').map((l) => l.trim()).filter(Boolean);
    const fields = {
      title: title.value.trim(), doneWhen: doneWhen.value.trim(),
      estimate: Math.min(20, Math.max(1, Math.round(Number(estimate.value)) || 1)),
      tasks: lines.slice(0, TASKS).map((text) => goal?.tasks.find((t) => t.text === text) ?? { id: newId(), text, done: false }),
    };
    if (goal) await change(ctx, goal.id, (g) => Object.assign(g, fields));
    else await ctx.store.update((d) => d.goals.push(makeGoal(ctx, week, fields)));
    if (lines.length > TASKS) ctx.toast('Seven tasks is the limit, so the rest were left out.');
    return ctx.go('plan');
  };
  return h('form', { class: 'card', onsubmit: save },
    h('h2', null, goal ? 'Edit goal' : 'Add a goal'),
    field('Title', title), field('Done when...', doneWhen), field('Focus blocks you expect (1 to 20)', estimate),
    field('Small tasks', tasks, 'One per line, up to seven.'),
    h('button', { type: 'submit', class: 'btn primary' }, 'Save goal'));
}
