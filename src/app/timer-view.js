import { h, fill, button, select, field } from '../core/dom.js';
import { left, isPaused, isOver, clockText, restMinutes, result } from '../rules/timer.js';
import { goalsOf } from '../rules/week.js';
import { today, thisWeek } from './state.js';
import { start, toggle, finish } from './timer-actions.js';
import { alertDone } from './alerts.js';

export function timerCard(ctx) {
  const data = ctx.store.data;
  const { timer } = data.settings;
  const box = h('section', { class: 'card timer' });
  const after = (fn) => async () => {
    await fn();
    ctx.rerender();
  };
  if (!timer) {
    const goals = goalsOf(data.goals, thisWeek(ctx)).filter((g) => !g.done);
    const choices = goals.flatMap((g) => [[`${g.id}|`, g.title], ...g.tasks.filter((t) => !t.done).map((t) => [`${g.id}|${t.id}`, `- ${t.text}`])]);
    const pick = select(choices[0]?.[0] ?? '|', choices.length ? choices : [['|', 'No goal, just focus']]);
    const done = data.blocks.filter((b) => b.day === today(ctx) && b.counts).length;
    const rest = restMinutes(data.settings, done);
    return fill(box, h('h2', null, 'Focus'), field('Work on', pick),
      h('div', { class: 'row' },
        button(`Start ${data.settings.focus} minutes`, after(() => start(ctx, data.settings.focus, 'focus', ...pick.value.split('|'))), 'primary big'),
        button(`Rest ${rest} minutes`, after(() => start(ctx, rest, 'rest', '', '')))));
  }
  const name = data.goals.find((g) => g.id === timer.goalId)?.title ?? (timer.kind === 'rest' ? 'Rest' : 'Focus');
  const clock = h('p', { class: 'clock', role: 'timer' });
  let over = false;
  const tick = () => {
    const now = ctx.now();
    clock.textContent = clockText(left(timer, now));
    if (!over && isOver(timer, now)) {
      over = true;
      alertDone(ctx, data.settings, `${name}: time is up.`);
      ctx.announce('Time is up.');
      draw();
    }
  };
  function draw() {
    const { minutes } = result(timer, ctx.now());
    fill(box, h('h2', null, name), clock,
      over
        ? [h('p', null, `This ${timer.kind === 'rest' ? 'rest' : 'block'} has ended.`),
          h('div', { class: 'row' },
            button(timer.kind === 'rest' ? 'Done' : `Log ${minutes} minutes`, after(() => finish(ctx)), 'primary'),
            timer.kind === 'focus' && button('Do not log it', after(() => finish(ctx, false))))]
        : h('div', { class: 'row' },
          button(isPaused(timer) ? 'Resume' : 'Pause', after(() => toggle(ctx)), 'primary'),
          button('Stop early', after(() => finish(ctx)))));
  }
  draw();
  tick();
  const id = setInterval(tick, 500);
  ctx.onLeave(() => clearInterval(id));
  return box;
}
