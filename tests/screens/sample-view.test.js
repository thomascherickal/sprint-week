import { describe, it, expect, afterEach, vi } from 'vitest';
import { start, $, $$, settle } from './helpers.js';

afterEach(() => vi.useRealTimers());

const section = (n) => $$('.sample-section')[n];
const heads = (n) => [...section(n).querySelectorAll('h3')].map((h) => h.textContent);
const texts = (card) => [...card.querySelectorAll('h4, p')].map((p) => p.textContent);
const find = (n, text) => [...section(n).querySelectorAll('.sample-card')].find((c) => c.textContent.includes(text));

describe('the Sample Data tab', () => {
  it('shows goals by week, blocks by goal, check-ins by energy and reviews, then adds them all', async () => {
    const ctx = await start('sample-data');
    expect($$('main h2').map((h) => h.textContent)).toEqual(['Goals (40)', 'Focus sessions (90)', 'Check-ins (10)', 'Friday reviews (10)']);
    expect($$('.sample-card')).toHaveLength(150);
    expect(heads(0)).toHaveLength(14);
    expect(heads(0).at(-1)).toBe('Week of 2027-01-11 (3)');
    expect(texts(find(0, 'Rewrite the headline'))).toEqual(['Rewrite the headline and About section', 'Done when both are live', '3 of 4 blocks', 'Draft three headlinesAsk a friend to read it']);
    expect(find(0, 'Count twenty postings').textContent).toContain('4 of 5 blocks, done');
    expect(heads(2)).toEqual(['Energy high (3)', 'Energy low (2)', 'Energy steady (5)']);
    expect(heads(3)).toEqual(['Nothing put off (5)', 'Some things put off for later (5)']);
    expect(texts(section(3).querySelector('.sample-card'))).toEqual(['Week of Mon, 4 Jan 2027', 'Worked: Mornings.', 'Did not: Late applying.', 'Stop: Refreshing job boards.']);
    expect(texts(section(1).querySelector('.sample-card'))).toEqual(['25 minutes, finished', 'Fri, 20 Nov 2026']);
    expect($$('.sample-card p').some((p) => p.textContent === 'Carried over from the week before')).toBe(true);
    expect($$('.sample-card h4').some((h) => h.textContent === '15 minutes, stopped early')).toBe(true);
    $('#sample-add-all').click();
    await settle();
    expect(ctx.store.data.blocks).toHaveLength(90);
  });
});
