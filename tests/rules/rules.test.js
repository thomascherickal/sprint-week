import { describe, it, expect } from 'vitest';
import { clampMinutes, isOver, isPaused, pause, startTimer, restMinutes, result } from '../../src/rules/timer.js';
import { reviewDue } from '../../src/rules/dates.js';
import { totals, lowRun, tooBig, nextGoals, markdown, blocksFor } from '../../src/rules/week.js';
import { SPRINTS } from '../../src/rules/sprints.js';

describe('timer and dates', () => {
  it('counts only whole minutes', () => {
    expect(result(startTimer(0, 25, 'focus'), 1170000).minutes).toBe(19);
  });
  it('keeps lengths between 5 and 90', () => {
    expect([1, 200, 'x', 0, '30'].map((v) => clampMinutes(v, 25))).toEqual([5, 90, 25, 25, 30]);
  });
  it('is over only when running and past the end; a long rest follows four blocks', () => {
    const t = startTimer(0, 5, 'focus');
    expect([isOver(t, 299999), isOver(t, 300000), isOver(pause(t, 1), 999999), isPaused({})]).toEqual([false, true, false, false]);
    expect([0, 3, 4, 8].map((n) => restMinutes({ rest: 5, long: 15 }, n))).toEqual([5, 5, 15, 15]);
  });
  it('shows the review from Friday to the end of the week', () => {
    const due = (start) => ['07', '08', '09', '10'].map((d) => reviewDue(`2027-01-${d}`, start));
    expect(due(1)).toEqual([false, true, true, true]);
    expect(due(0)).toEqual([false, true, true, false]);
  });
});

describe('the week', () => {
  const goal = (id, extra) => ({ id, title: id, doneWhen: '', estimate: 5, carried: 0, done: false, week: 'w', tasks: [{ id: 't', done: true }, { id: 'u', done: false }], ...extra });
  it('counts only its own check-ins and handles an empty week', () => {
    const data = { goals: [], blocks: [], checkins: ['2027-01-03', '2027-01-04', '2027-01-10', '2027-01-11'].map((id) => ({ id })) };
    expect(totals(data, '2027-01-04')).toMatchObject({ checkins: 2, percent: 0 });
    expect(blocksFor([{ goalId: 'a', counts: false }], 'a')).toBe(0);
  });
  it('notices three low days in a row, and only three', () => {
    const c = (id, energy = 'low') => ({ id, energy });
    expect(lowRun([c('2027-01-10'), c('2027-01-11'), c('2027-01-12')], '2027-01-12')).toBe(true);
    expect(lowRun([c('2027-01-11'), c('2027-01-12')], '2027-01-12')).toBe(false);
    expect(lowRun([c('2027-01-10', 'high'), c('2027-01-11'), c('2027-01-12')], '2027-01-12')).toBe(false);
  });
  it('asks about a goal carried twice', () => {
    expect([tooBig({ carried: 1 }), tooBig({ carried: 2 })]).toEqual([false, true]);
  });
  it('carries, splits and drops, keeping at most three', () => {
    const next = nextGoals([goal('a'), goal('b'), goal('c')], { b: 'drop', c: 'split' }, ['a', 'new']);
    expect(next.map((g) => [g.title, g.estimate, g.carried])).toEqual([['a', 5, 1], ['c (part 1)', 3, 0], ['c (part 2)', 3, 0]]);
    expect(next[0].tasks).toHaveLength(1);
    expect(nextGoals([], {}, [' x ', '', 'y'])).toHaveLength(2);
    expect(nextGoals([goal('a')], {}, ['a'])).toHaveLength(1);
  });
  it('writes a week as Markdown', () => {
    const data = { goals: [goal('a', { done: true, doneWhen: 'live' }), goal('b')], blocks: [], checkins: [],
      weeks: [{ id: 'w', review: { worked: 'x', didNot: 'y', stop: 'z' } }] };
    const text = markdown(data, 'w');
    expect(text).toContain('- [x] a (0 of 5 blocks)\n  Done when live\n- [ ] b');
    expect(text).toContain('**What I will stop:** z');
    expect(markdown({ ...data, goals: [], weeks: [] }, 'w')).toContain('No goals.');
  });
  it('has the four book sprints', () => {
    expect(SPRINTS.map((s) => s.items.length)).toEqual([5, 4, 4, 4]);
  });
});
