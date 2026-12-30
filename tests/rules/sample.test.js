import { describe, it, expect } from 'vitest';
import { app } from '../../src/app/app.js';
import { clean } from '../../src/core/validate.js';

const data = app.sample(new Date(2027, 0, 15, 10).getTime());

describe('the sample data', () => {
  it('has ten times the original records', () => {
    expect(Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length]))).toEqual({ goals: 40, weeks: 10, blocks: 90, checkins: 10 });
  });
  it('is valid, marked as sample and has unique ids', () => {
    for (const [name, spec] of Object.entries(app.collections)) {
      const ids = data[name].map((r) => r.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const record of data[name]) {
        expect(clean(record, spec)).toEqual(record);
        expect(record.sample).toBe(true);
      }
    }
    for (const r of [...data.goals, ...data.blocks]) expect(r.id).toMatch(/^sample-/);
  });
  it('spreads goals over many weeks, three at most each, with real blocks', () => {
    const weeks = data.goals.map((g) => g.week);
    expect(new Set(weeks).size).toBeGreaterThanOrEqual(6);
    for (const w of weeks) expect(weeks.filter((x) => x === w).length).toBeLessThanOrEqual(3);
    expect(new Set(data.goals.map((g) => g.title)).size).toBeGreaterThanOrEqual(30);
    for (const b of data.blocks) expect(data.goals.find((g) => g.id === b.goalId).week).toBe(b.week);
    expect(new Set(data.checkins.map((c) => c.energy)).size).toBe(3);
  });
});
