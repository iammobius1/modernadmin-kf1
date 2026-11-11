// SPDX-License-Identifier: GPL-3.0-only
const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
test('render community examples using synthetic data only', async ({ page, request }) => {
  test.skip(process.env.UPDATE_SCREENSHOTS !== '1', 'Screenshots are regenerated deliberately with npm run screenshots.');
  fs.mkdirSync('docs/screenshots', { recursive: true });
  await request.post('/__reset', { form: { friendly: '1' } });
  await request.post('/__players', { form: { count: '4' } });
  await page.clock.install({ time: new Date('2026-01-01T19:30:00') });
  await page.goto('/ServerAdmin/'); await expect(page.locator('#connection')).toHaveText('Connected');
  await page.locator('#read-theme').click(); await expect(page.locator('#active-theme')).toHaveText('Regular');
  await page.locator('#remember-history').check(); await page.locator('#auto-refresh').selectOption('5'); await page.locator('h1').click();
  await page.clock.runFor(5100);
  await page.screenshot({ path: 'docs/screenshots/overview.png', fullPage: true });
  await page.evaluate(() => ModernAdmin.admin.navigate('defaultsframe?Page=defaults_rules&Filter=Game'));
  await page.screenshot({ path: 'docs/screenshots/configuration.png', fullPage: true });
  await page.evaluate(() => ModernAdmin.admin.navigate('console'));
  await page.locator('#console-input').fill('Welcome! Next map: Biotics Lab.'); await page.locator('#console-form button[type=submit]').click();
  await expect(page.locator('#console-output')).toContainText('Welcome!');
  await expect.poll(() => page.evaluate(() => ModernAdmin.state.busy)).toBe(false);
  await page.screenshot({ path: 'docs/screenshots/console.png', fullPage: true });
  for (const count of [3, 5, 6, 4, 5, 3, 4]) {
    await request.post('/__players', { form: { count: String(count) } });
    await page.locator('h1').click(); await page.clock.runFor(5100);
  }
  await expect.poll(() => page.evaluate(() => ModernAdmin.state.busy)).toBe(false);
  await page.locator('#auto-refresh').selectOption('0');
  await page.evaluate(() => ModernAdmin.admin.navigate('history'));
  await expect(page.locator('#history-section')).toBeVisible();
  await expect(page.locator('#history-rows tr')).not.toHaveCount(0);
  await page.screenshot({ path: 'docs/screenshots/history.png', fullPage: true });
  await page.evaluate(() => ModernAdmin.admin.navigate('overview'));
  await expect(page.locator('#overview-content')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'docs/screenshots/mobile.png', fullPage: true });
});
