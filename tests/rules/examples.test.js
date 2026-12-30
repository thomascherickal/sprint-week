import { describe, it, expect } from 'vitest';
import { startTimer, pause, resume, left, result, clockText } from '../../src/rules/timer.js';
import { dayOf, weekOf } from '../../src/rules/dates.js';
import { totals } from '../../src/rules/week.js';

const at = (h, m = 0, day = 12) => new Date(2027, 0, day, h, m).getTime();
const block = () => startTimer(at(10), 25, 'focus');

describe('the worked examples', () => {
  it('a reload at 10:10 shows 15:00 left', () => {
    expect(clockText(left(JSON.parse(JSON.stringify(block())), at(10, 10)))).toBe('15:00');
  });
  it('paused at 10:10 and resumed at 10:20 ends at 10:35', () => {
    expect(resume(pause(block(), at(10, 10)), at(10, 20)).endsAt).toBe(at(10, 35));
  });
  it('20 of 25 minutes is a block; 19 is minutes only', () => {
    expect(result(block(), at(10, 20))).toEqual({ minutes: 20, counts: true });
    expect(result(block(), at(10, 19))).toEqual({ minutes: 19, counts: false });
  });
  it('a block started at 23:50 on Tuesday counts for Tuesday', () => {
    const timer = startTimer(at(23, 50), 25, 'focus');
    expect(left(timer, at(0, 15, 13))).toBe(0);
    expect(dayOf(timer.startedAt)).toBe('2027-01-12');
  });
  it('3, 6 and 0 of 4, 6 and 2 blocks is 9 of 12, 75%, with no goal done', () => {
    const goals = [4, 6, 2].map((estimate, i) => ({ id: `g${i}`, week: 'w', estimate, done: false }));
    const blocks = [...Array(9)].map((_, i) => ({ week: 'w', goalId: i < 3 ? 'g0' : 'g1', counts: true, minutes: 25 }));
    expect(totals({ goals, blocks, checkins: [] }, 'w')).toMatchObject({ finished: 9, planned: 12, percent: 75, goalsDone: 0 });
  });
  it('Sunday 10 January 2027 is in the week of the 4th with Monday starts, its own with Sunday starts', () => {
    expect(weekOf('2027-01-10', 1)).toBe('2027-01-04');
    expect(weekOf('2027-01-10', 0)).toBe('2027-01-10');
  });
});
