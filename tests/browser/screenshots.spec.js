// SPDX-License-Identifier: GPL-3.0-only
const {test,expect}=require('@playwright/test'),fs=require('node:fs');
test('render community examples using synthetic data only',async({page,request})=>{
  test.skip(process.env.UPDATE_SCREENSHOTS!=='1','Screenshots are regenerated deliberately with npm run screenshots.');
  fs.mkdirSync('docs/screenshots',{recursive:true});
  await request.post('/__reset',{form:{friendly:'1'}});
  await page.clock.install({time:new Date('2026-01-01T19:30:00')});
  await request.post('/__session',{form:{roster:JSON.stringify([{name:'Demo Medic',kills:142,score:1600,ping:34},{name:'Demo Support',kills:121,score:900,ping:48},{name:'Demo Sharpshooter',kills:114,score:2200,ping:28}])}});
  await page.goto('/ServerAdmin/');await expect(page.locator('#connection')).toHaveText('Connected');
  const nav=async r=>{await expect.poll(()=>page.evaluate(()=>ModernAdmin.state.busy)).toBe(false);await page.evaluate(r=>ModernAdmin.admin.navigate(r),r);};
  const shot=async name=>{await page.clock.runFor(50);await page.screenshot({path:'docs/screenshots/'+name+'.png',fullPage:true});};
  await page.locator('#remember-history').check();await page.locator('#read-diagnostics').click();await expect(page.locator('#diagnostic-state')).toContainText(' - sampled ');await expect.poll(()=>page.evaluate(()=>ModernAdmin.state.busy)).toBe(false);await shot('overview');
  await nav('current_game');await page.locator('#read-theme').click();await expect(page.locator('#active-theme')).toHaveText('Regular');await shot('game');
  await nav('defaultsframe?Page=defaults_rules&Filter=Game');await shot('configuration');
  await nav('defaultsframe');await shot('rotation');
  await nav('current_mutators');await shot('mutators');
  await nav('current_bots');await shot('bots');
  await nav('current_players');await shot('players');
  await nav('console');await page.locator('#console-input').fill('Welcome! Next map: Biotics Lab.');await page.locator('#console-form button[type=submit]').click();await expect(page.locator('#console-output')).toContainText('Welcome!');
  await page.locator('#console-mode').selectOption('command');await page.locator('#console-input').fill('get');await shot('console');
  await page.locator('#console-input').press('Escape');await page.locator('#console-format').selectOption('readable');await shot('console-readable');
  await page.locator('#catalog-summary').click();await page.locator('#catalog-search').fill('GameDifficulty');await shot('command-catalog');
  await nav('history');await page.locator('#remember-matches').check();await page.locator('#sample-game-clock').check();await request.post('/__session',{form:{clock:'360'}});await page.evaluate(()=>ModernAdmin.action(()=>ModernAdmin.refresh()));
  await page.clock.runFor(60000);
  await request.post('/__session',{form:{clock:'420',roster:JSON.stringify([{name:'Demo Medic',kills:182,score:2400,ping:34},{name:'Demo Sharpshooter',kills:157,score:3100,ping:28}])}});
  await page.evaluate(()=>ModernAdmin.action(()=>ModernAdmin.refresh()));
  await page.clock.runFor(60000);
  await request.post('/__session',{form:{clock:'0',map:'KF-Farm',roster:JSON.stringify([{name:'Demo Medic',kills:4,score:100,ping:34}])}});
  await page.evaluate(()=>ModernAdmin.action(()=>ModernAdmin.refresh()));
  await page.locator('.match-card').last().evaluate(n=>n.open=true);await shot('history');
  await nav('appearance');await shot('appearance');
  await page.locator('#color-preset').selectOption('light');await page.locator('#apply-colors').click();await shot('light');
  for(const theme of ['green','blue']){await page.locator('#color-preset').selectOption(theme);await page.locator('#apply-colors').click();await shot(theme);}
  await page.locator('#color-preset').selectOption('blood');await page.locator('#apply-colors').click();
  await nav('current_game');await page.setViewportSize({width:390,height:844});await shot('mobile');
});
