import { describe, it, expect, vi, afterEach } from 'vitest';
import { $, $$, byText, click, labelled, type, settle, start, go } from './helpers.js';

afterEach(() => vi.useRealTimers());
const submit = (form = $('form')) => form.dispatchEvent(new Event('submit', { cancelable: true }));
const goals = (ctx) => ctx.store.data.goals;

describe('planning', () => {
  it('adds, edits, deletes and limits to three goals', async () => {
    const ctx = await start('');
    click('Plan this week');
    go(ctx, 'plan');
    submit();
    expect($('.toasts').textContent).toContain('Give the goal a title.');
    type(labelled('Title'), 'One');
    type(labelled('Focus blocks'), '99');
    type(labelled('Small tasks'), 'a\nb\nc\nd\ne\nf\ng\nh\n');
    submit();
    await settle();
    expect(goals(ctx)[0]).toMatchObject({ estimate: 20, week: '2027-01-11' });
    expect(goals(ctx)[0].tasks).toHaveLength(7);
    go(ctx, `plan/${goals(ctx)[0].id}`);
    type(labelled('Focus blocks'), '');
    type(labelled('Small tasks'), 'a\nz');
    submit();
    await settle();
    expect(goals(ctx)[0]).toMatchObject({ estimate: 1 });
    expect(goals(ctx)[0].tasks.map((t) => t.text)).toEqual(['a', 'z']);
    for (const name of ['Two', 'Three']) {
      go(ctx, 'plan');
      type(labelled('Title'), name);
      submit();
      await settle();
    }
    go(ctx, 'plan');
    expect($('main').textContent).toContain('Three is the point.');
    byText('Delete').click();
    await settle();
    expect(goals(ctx)).toHaveLength(2);
    $('.toasts button').click();
    await settle();
    expect(goals(ctx)).toHaveLength(3);
  });
  it('loads a sprint template and keeps the rest for later', async () => {
    const ctx = await start('plan');
    const pick = labelled('Template');
    type(pick, '0', 'change');
    click('Load chosen goals');
    expect($('.toasts').textContent).toContain('Choose 1 to 3.');
    $$('input[type=checkbox]').slice(0, 3).forEach((b) => b.click());
    click('Load chosen goals');
    await settle();
    expect(goals(ctx)).toHaveLength(3);
    expect($('main').textContent).toContain('Later');
    type(labelled('Template'), '1', 'change');
    click('Load chosen goals');
    expect($('.toasts').textContent).toContain('All three slots are full.');
    type(labelled('Template'), '', 'change');
    expect(byText('Load chosen goals')).toBeUndefined();
  });
  it('ticks tasks and goals, checks in and shows tomorrow', async () => {
    const ctx = await start('', { sample: true });
    expect($('.one').textContent).toContain('Send the draft to Sam.');
    labelled('Ask a friend').click();
    await settle();
    labelled('Goal done').click();
    await settle();
    expect(goals(ctx)[0]).toMatchObject({ done: true, sample: false });
    const save = async (energy) => {
      type(labelled('What moved?'), 'x');
      type(labelled('Energy'), energy, 'change');
      submit($('form.checkin'));
      await settle();
    };
    await save('low');
    expect($('main').textContent).toContain('Update check-in');
    await ctx.store.update((d) => {
      d.checkins = ['13', '14', '15'].map((n) => ({ id: `2027-01-${n}`, moved: '', blocker: '', next: '', energy: 'low', updatedAt: 1 }));
      d.goals[1].carried = 2;
    });
    ctx.rerender();
    expect($('main').textContent).toContain('A lighter day is fine.');
    expect($('main').textContent).toContain('Friday review');
    expect($('main').textContent).toContain('Is this too big');
  });
});
