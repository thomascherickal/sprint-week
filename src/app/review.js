import { h, field, select } from '../core/dom.js';
import { addDays } from '../rules/dates.js';
import { SLOTS, goalsOf, totals, nextGoals, tooBig } from '../rules/week.js';
import { thisWeek, weekRecord, makeGoal } from './state.js';

export function reviewScreen(ctx) {
  const data = ctx.store.data;
  const week = thisWeek(ctx);
  const t = totals(data, week);
  const unfinished = goalsOf(data.goals, week).filter((g) => !g.done);
  const saved = data.weeks.find((w) => w.id === week)?.review;
  const area = (value) => h('textarea', { rows: 3, value: value ?? '' });
  const worked = area(saved?.worked);
  const didNot = area(saved?.didNot);
  const stop = area(saved?.stop);
  const upcoming = goalsOf(data.goals, addDays(week, 7));
  // Opening a saved review again shows what was chosen, going by next week's titles.
  const before = (g) => {
    if (upcoming.some((u) => u.title === `${g.title} (part 1)`)) return 'split';
    return saved && !upcoming.some((u) => u.title === g.title) ? 'drop' : 'carry';
  };
  const picks = unfinished.map((g) => ({ g, el: select(before(g), [['carry', 'Carry over'], ['split', 'Split in two'], ['drop', 'Drop']]) }));
  const titles = Array.from({ length: SLOTS }, (_, i) => h('input', { maxlength: 120, value: upcoming[i]?.title ?? '' }));
  const save = async (event) => {
    event.preventDefault();
    const choices = Object.fromEntries(picks.map(({ g, el }) => [g.id, el.value]));
    const next = addDays(week, 7);
    const goals = nextGoals(unfinished, choices, titles.map((x) => x.value));
    await ctx.store.update((d) => {
      const record = weekRecord(d, week, ctx.now());
      Object.assign(record, { review: { worked: worked.value.trim(), didNot: didNot.value.trim(), stop: stop.value.trim() }, updatedAt: ctx.now(), sample: false });
      // Saving again replaces next week's list; blocks already logged keep their goal.
      const old = goalsOf(d.goals, next);
      const list = goals.map((g) => ({ ...makeGoal(ctx, next, g), ...(old.find((o) => o.title === g.title) ?? {}) }));
      d.goals = [...d.goals.filter((g) => g.week !== next), ...list];
    });
    ctx.toast('Review saved. Next week is ready.');
    ctx.go('weeks');
  };
  const fact = (n, label) => h('li', null, h('strong', null, String(n)), h('span', null, label));
  return [
    h('h1', null, 'Friday review'),
    h('ul', { class: 'facts' }, fact(`${t.goalsDone} of ${t.goals}`, 'goals done'), fact(t.finished, 'blocks finished'),
      fact(t.minutes, 'minutes focused'), fact(t.checkins, 'check-ins made')),
    h('form', { class: 'stack', onsubmit: save },
      h('section', { class: 'card' }, field('What worked?', worked), field('What did not?', didNot), field('What will I stop?', stop)),
      picks.length > 0 && h('section', { class: 'card' }, h('h2', null, 'Unfinished goals'),
        picks.map(({ g, el }) => h('div', null, field(g.title, el),
          tooBig(g) && h('p', { class: 'note warn' }, 'Is this too big, or not really wanted?')))),
      h('section', { class: 'card' }, h('h2', null, "What are next week's three?"),
        h('p', { class: 'hint' }, 'Carried goals come first. Three is the point.'),
        titles.map((el, i) => field(`Goal ${i + 1}`, el))),
      h('button', { type: 'submit', class: 'btn primary big' }, 'Save review')),
  ];
}
