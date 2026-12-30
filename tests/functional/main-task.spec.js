import { test, expect } from '@playwright/test';

async function tabTo(page, locator) {
  for (let i = 0; i < 80; i += 1) {
    if (await locator.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error('not reachable by keyboard');
}

test('plan a goal, focus on it and check in by keyboard, across two tabs', async ({ page, context }) => {
  await page.route('https://openrouter.ai/**', (r) => r.fulfill({ json: { data: [] }, headers: { 'access-control-allow-origin': '*' } })); // tabbing may pass the assistant
  await context.clock.install({ time: new Date(2027, 0, 12, 10, 0, 0) });
  await page.goto('./#/');
  await tabTo(page, page.getByRole('button', { name: 'Plan this week' }));
  await page.keyboard.press('Enter');
  await tabTo(page, page.getByLabel('Title'));
  await page.keyboard.type('Send five messages');
  await page.keyboard.press('Enter');
  await expect(page.getByText('1 of 3 slots used.')).toBeVisible();
  await tabTo(page, page.getByRole('link', { name: 'Today', exact: true }));
  await page.keyboard.press('Enter');
  const other = await context.newPage();
  await other.goto('./#/');
  await tabTo(page, page.getByRole('button', { name: 'Start 25 minutes' }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('timer')).toHaveText('25:00');
  await expect(other.getByRole('timer')).toBeVisible();
  await expect(other.getByRole('button', { name: 'Start 25 minutes' })).toHaveCount(0);
  await other.close();
  await context.clock.fastForward('10:00');
  await page.reload();
  await expect(page.getByRole('timer')).toHaveText(/^1[45]:\d\d$/);
  await context.clock.fastForward('16:00');
  await tabTo(page, page.getByRole('button', { name: 'Log 25 minutes' }));
  await page.keyboard.press('Enter');
  await expect(page.getByText('1 of 4 blocks (25%).')).toBeVisible();
  await tabTo(page, page.getByLabel('What moved?'));
  await page.keyboard.type('Two messages drafted');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Update check-in' })).toBeVisible();
});
