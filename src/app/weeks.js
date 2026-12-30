import { h, button } from '../core/dom.js';
import { download } from '../core/files.js';
import { totals, goalsOf, blocksFor, markdown } from '../rules/week.js';

export function weeksScreen(ctx) {
  const data = ctx.store.data;
  const ids = [...new Set([...data.goals.map((g) => g.week), ...data.blocks.map((b) => b.week), ...data.weeks.map((w) => w.id)])].sort().reverse();
  const rows = ids.map((id) => ({ id, ...totals(data, id), review: data.weeks.find((w) => w.id === id)?.review }));
  const most = Math.max(1, ...rows.map((r) => r.finished));
  const reviewed = rows.filter((r) => r.review).length;
  const bar = (n) => {
    const el = h('span', { class: 'bar' });
    el.style.width = `${(n / most) * 100}%`;
    return h('span', { class: 'track', 'aria-hidden': 'true' }, el);
  };
  return [
    h('h1', null, 'Past weeks'),
    h('p', { class: 'count' }, h('strong', null, String(reviewed)), reviewed === 1 ? 'week reviewed' : 'weeks reviewed'),
    rows.length === 0 && h('p', { class: 'card empty' }, 'Your weeks will show here.'),
    rows.length > 0 && h('table', { class: 'sr' }, h('caption', null, 'Blocks finished each week'),
      h('tbody', null, rows.map((r) => h('tr', null, h('th', null, r.id), h('td', null, String(r.finished)))))),
    rows.map((r) => h('section', { class: 'card' },
      h('h2', null, `Week of ${r.id}`), bar(r.finished),
      h('p', null, `${r.finished} blocks, ${r.minutes} minutes, ${r.goalsDone} of ${r.goals} goals done.`),
      h('ul', null, goalsOf(data.goals, r.id).map((g) => h('li', null, `${g.done ? 'Done: ' : ''}${g.title} (${blocksFor(data.blocks, g.id)} of ${g.estimate})`))),
      r.review && h('p', null, `Worked: ${r.review.worked} Did not: ${r.review.didNot} Stop: ${r.review.stop}`),
      button('Export as Markdown', () => download(`week-${r.id}.md`, markdown(data, r.id), 'text/markdown')))),
  ];
}
