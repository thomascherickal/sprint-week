import { describe, it, expect, vi, afterEach } from 'vitest';
import { $, $$, click, labelled, type, settle, start, go } from './helpers.js';

afterEach(() => vi.useRealTimers());
const submit = () => $('form').dispatchEvent(new Event('submit', { cancelable: true }));

describe('review and past weeks', () => {
  it('opens with facts and fills next week, twice without duplicating', async () => {
    const ctx = await start('review', { sample: true });
    expect($('.facts').textContent).toContain('0 of 3');
    await ctx.store.update((d) => { d.goals[0].carried = 2; });
    ctx.rerender();
    expect($('main').textContent).toContain('Is this too big');
    type(labelled('What worked?'), 'Mornings');
    type(labelled('Finish one case study'), 'drop', 'change');
    submit();
    await settle();
    const next = () => ctx.store.data.goals.filter((g) => g.week === '2027-01-18');
    expect(next().map((g) => g.title)).toEqual(['Rewrite the headline and About section', 'Send five warm messages']);
    const ids = next().map((g) => g.id);
    go(ctx, 'review');
    expect(labelled('What worked?').value).toBe('Mornings');
    submit();
    await settle();
    expect(next().map((g) => g.id)).toEqual(ids);
  });
  it('remembers a split when the review is opened again', async () => {
    const ctx = await start('review', { sample: true });
    type(labelled('Finish one case study'), 'split', 'change');
    submit();
    await settle();
    go(ctx, 'review');
    expect(labelled('Finish one case study').value).toBe('split');
  });
  it('lists weeks and exports one', async () => {
    const ctx = await start('weeks');
    expect($('main').textContent).toContain('Your weeks will show here.');
    await ctx.store.update((d) => Object.assign(d, ctx.app.sample(Date.now()), { settings: d.settings }));
    ctx.rerender();
    expect($('.count strong').textContent).toBe('10');
    expect($$('table tr')).toHaveLength(14);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const save = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    click('Export as Markdown');
    expect(save).toHaveBeenCalled();
    await ctx.store.update((d) => { d.goals[3].done = true; });
    ctx.rerender();
    expect($('main').textContent).toContain('Done: Count twenty postings');
    await ctx.store.update((d) => { d.weeks = d.weeks.slice(0, 1); });
    ctx.rerender();
    expect($('.count').textContent).toBe('1week reviewed');
  });
  it('reviews an empty week', async () => {
    await start('review');
    expect($('.facts').textContent).toContain('0 of 0');
    expect($('main').textContent).not.toContain('Unfinished goals');
  });
});
