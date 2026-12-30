import { h, field, select } from '../core/dom.js';
import { today } from './state.js';

export function checkinCard(ctx) {
  const id = today(ctx);
  const found = ctx.store.data.checkins.find((c) => c.id === id);
  const line = (value) => h('input', { maxlength: 300, value: value ?? '' });
  const moved = line(found?.moved);
  const blocker = line(found?.blocker);
  const next = line(found?.next);
  const energy = select(found?.energy ?? 'steady', ['low', 'steady', 'high']);
  const save = async (event) => {
    event.preventDefault();
    await ctx.store.update((d) => {
      d.checkins = [...d.checkins.filter((c) => c.id !== id),
        { id, moved: moved.value.trim(), blocker: blocker.value.trim(), next: next.value.trim(), energy: energy.value, updatedAt: ctx.now() }];
    });
    ctx.toast('Check-in saved.');
    ctx.rerender();
  };
  return h('form', { class: 'card checkin', onsubmit: save },
    h('h2', null, 'One-minute check-in'),
    field('What moved?', moved), field('What is in the way?', blocker), field('What is the one thing for tomorrow?', next),
    field('Energy', energy),
    h('button', { type: 'submit', class: 'btn primary' }, found ? 'Update check-in' : 'Save check-in'));
}
