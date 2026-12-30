import { describe, it, expect, vi, afterEach } from 'vitest';
import { $, byText, click, labelled, type, settle, start, go } from './helpers.js';
import { start as startTimer, toggle, finish } from '../../src/app/timer-actions.js';

afterEach(() => vi.useRealTimers());
const advance = async (minutes) => {
  await vi.advanceTimersByTimeAsync(minutes * 60000);
  await settle();
};
const clock = () => $('.clock').textContent;

describe('the focus timer', () => {
  it('starts, pauses, resumes, ends and logs only when asked', async () => {
    const ctx = await start('', { sample: true });
    const before = ctx.store.data.blocks.length;
    click('Start 25 minutes');
    await settle();
    expect(clock()).toMatch(/^2[45]:/);
    click('Pause');
    await settle();
    await advance(10);
    click('Resume');
    await settle();
    await advance(26);
    expect($('.timer').textContent).toContain('This block has ended.');
    expect(ctx.store.data.blocks).toHaveLength(before);
    click('Log 25 minutes');
    await settle();
    expect(ctx.store.data.blocks.at(-1)).toMatchObject({ minutes: 25, counts: true, goalId: 'sample-g1' });
  });
  it('rests, stops early, discards and refuses a second timer', async () => {
    const ctx = await start('');
    await toggle(ctx);
    await finish(ctx);
    click('Rest 5 minutes');
    await settle();
    await startTimer(ctx, 25, 'focus', '', '');
    expect($('.toasts').textContent).toContain('A timer is already running.');
    await advance(6);
    click('Done');
    await settle();
    click('Start 25 minutes');
    await settle();
    click('Stop early');
    await settle();
    expect(ctx.store.data.blocks).toHaveLength(0);
    click('Start 25 minutes');
    await settle();
    await advance(26);
    click('Do not log it');
    await settle();
    expect(ctx.store.data.blocks).toHaveLength(0);
    expect(ctx.store.data.settings.timer).toBeNull();
  });
  it('sounds and notifies only when switched on', async () => {
    const tone = { frequency: {}, connect: vi.fn(), start: vi.fn(), stop: vi.fn() };
    const AudioContext = vi.fn(function Audio() { return { createOscillator: () => tone, destination: {}, currentTime: 0 }; });
    const Notification = vi.fn();
    Notification.permission = 'granted';
    Notification.requestPermission = vi.fn();
    const ctx = await start('settings', { win: { AudioContext, Notification } });
    labelled('Play a short sound').click();
    await settle();
    labelled('Show a notification').click();
    await settle();
    expect(Notification.requestPermission).toHaveBeenCalled();
    labelled('Show a notification').click();
    await settle();
    labelled('Show a notification').click();
    await settle();
    go(ctx, '');
    click('Start 25 minutes');
    await settle();
    await advance(26);
    expect(tone.start).toHaveBeenCalledOnce();
    expect(Notification).toHaveBeenCalledOnce();
    expect(byText('Log 25 minutes')).toBeDefined();
  });
  it('clamps lengths and can start the week on Sunday', async () => {
    const ctx = await start('settings');
    type(labelled('Focus minutes'), '200', 'change');
    type(labelled('Weeks start on'), '0', 'change');
    await settle();
    expect(ctx.store.data.settings).toMatchObject({ focus: 90, weekStart: 0 });
  });
});
