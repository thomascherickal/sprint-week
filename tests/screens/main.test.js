import { it, expect, vi } from 'vitest';
import { app } from '../../src/app/app.js';

it('starts the app', async () => {
  const boot = vi.fn();
  vi.doMock('../../src/boot.js', () => ({ boot }));
  await import('../../src/main.js');
  expect(boot).toHaveBeenCalledWith(app, { landing: 'explain' });
});
