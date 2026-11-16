// SPDX-License-Identifier: GPL-3.0-only
const { test, expect } = require('@playwright/test');
test('navigation waits for an active refresh instead of dropping the click',async({page})=>{
  await ready(page);let release;
  await page.route('**/ServerAdmin/current_game',async r=>{await new Promise(resolve=>{release=resolve;});await r.continue();});
  await page.evaluate(()=>{ModernAdmin.action(()=>ModernAdmin.refresh());});
  await expect.poll(()=>typeof release).toBe('function');
  const navigation=page.evaluate(()=>ModernAdmin.admin.navigate('current_bots'));
  release();await navigation;await expect(page.locator('h1')).toHaveText('Bots');
});
test('initial map draft selects the running map rather than the first alphabetical map',async({page,request})=>{
  await request.post('/__session',{form:{map:'KF-Farm'}});await ready(page);await nav(page,'current_game');await expect(page.locator('#map-select')).toHaveValue('KF-Farm');
});
test('optional game clock ignores class defaults, throttles sampling and detects a reset',async({page,request})=>{
  await ready(page);await page.clock.install();await nav(page,'history');await page.locator('#remember-matches').check();await page.locator('#sample-game-clock').check();
  await request.post('/__session',{form:{clock:'120'}});await refresh(page);await expect(page.locator('#match-list')).toContainText('120 seconds');
  await request.post('/__session',{form:{clock:'150'}});await refresh(page);await expect(page.locator('#match-list')).toContainText('120 seconds');
  await page.clock.runFor(31000);await refresh(page);await expect(page.locator('#match-list')).toContainText('150 seconds');
  await request.post('/__session',{form:{clock:'0'}});await page.clock.runFor(31000);await refresh(page);
  await expect(page.locator('.match-card')).toHaveCount(2);await expect(page.locator('#match-list')).toContainText('Game clock reset observed');
  expect(await writes(request)).toHaveLength(0);
});
test('failed game-type preview blocks applying mismatched stale map options',async({page})=>{
  await ready(page);await nav(page,'current_game');
  await page.route('**/ServerAdmin/current_game',r=>r.request().method()==='POST'?r.abort():r.continue());
  await page.locator('#game-select').selectOption('Example.OtherGame');
  await expect(page.locator('#notice')).toHaveAttribute('data-error','true');await expect(page.locator('#change-map')).toBeDisabled();
  await refresh(page);await expect(page.locator('#game-select')).toHaveValue('KFmod.KFGameType');
});
test.beforeEach(async ({request})=>{await request.post('/__reset',{form:{friendly:'1'}});});
async function ready(page){await page.goto('/ServerAdmin/');await expect(page.locator('#connection')).toHaveText('Connected');}
async function nav(page,route){await expect.poll(()=>page.evaluate(()=>ModernAdmin.state.busy)).toBe(false);await page.evaluate(r=>ModernAdmin.admin.navigate(r),route);}
async function refresh(page){await page.evaluate(()=>ModernAdmin.action(()=>ModernAdmin.refresh()));}
async function writes(request){return (await (await request.get('/__state')).json()).writes;}

test('game type preview is read-only and final apply loads game and map in one request',async({page,request})=>{
  await ready(page);await nav(page,'current_game');
  await page.locator('#game-select').selectOption('Example.OtherGame');
  await expect(page.locator('#notice')).toContainText('staged');
  await page.locator('#map-select').selectOption('KF-Farm');
  expect(await writes(request)).toHaveLength(0);
  await page.locator('#change-map').click();await page.locator('#confirm-map').click();
  await expect(page.locator('#notice')).toContainText('Session-load request sent');
  const w=await writes(request);expect(w).toHaveLength(1);
  expect(w[0].SwitchGameTypeAndMap).toEqual(['Switch']);expect(w[0].GameTypeSelect).toEqual(['Example.OtherGame']);expect(w[0].MapSelect).toEqual(['KF-Farm']);expect(w[0].SwitchMap).toBeUndefined();
});

test('each view replaces the page title and description',async({page})=>{
  await ready(page);
  for(const [route,title]of [['current_game','Game & map'],['current_bots','Bots'],['current_mutators','Mutators'],['console','Console & chat'],['history','Local history'],['appearance','Appearance']]){
    await nav(page,route);await expect(page.locator('h1')).toHaveText(title);await expect(page.locator('#page-description')).not.toBeEmpty();
  }
  await expect(page.locator('body')).not.toContainText('At your command');
});

test('unavailable handler becomes one structured message without decorative error markup',async({page})=>{
  await ready(page);await page.route('**/ServerAdmin/adminsframe',r=>r.fulfill({contentType:'text/html',body:'<table><tr><td>Error</td><td><table><tr><td>Page not found!</td></tr></table></td></tr></table>'}));
  await nav(page,'adminsframe');await expect(page.locator('.empty-state')).toHaveCount(1);
  await expect(page.locator('#section-content')).toContainText('basic administrator access');
  await expect(page.locator('#section-content table')).toHaveCount(0);
});

test('mutator groups are labeled and exclusive choices remain exclusive',async({page,request})=>{
  await ready(page);await nav(page,'current_mutators');
  await expect(page.getByText('Independent selections',{exact:true})).toBeVisible();
  await expect(page.locator('.exclusive-group legend')).toHaveText('Loadout');
  await page.locator('input[value="Example.A"]').check();await page.locator('input[value="Example.B"]').check();
  await expect(page.locator('input[value="Example.A"]')).not.toBeChecked();
  page.once('dialog',d=>d.accept());await page.locator('[name=setmutes]').click();await expect(page.locator('#notice')).toContainText('Request processed');
  expect((await writes(request))[0].Loadout).toEqual(['Example.B']);
});

test('forms fit mobile width without decorative nested tables',async({page})=>{
  await page.setViewportSize({width:390,height:844});await ready(page);
  for(const route of ['current_bots','current_mutators','defaultsframe','defaults_rules','admins_account','appearance','console']){
    await nav(page,route);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route).toBe(true);
    await expect(page.locator('#section-content table table')).toHaveCount(0);
  }
});

test('console completion supports arrows and Tab without executing a selection',async({page,request})=>{
  await ready(page);await nav(page,'console');await page.locator('#console-mode').selectOption('command');
  await page.locator('#console-input').fill('get');await expect(page.locator('#command-suggestions')).toBeVisible();
  await page.locator('#console-input').press('ArrowDown');await page.locator('#console-input').press('Tab');
  await expect(page.locator('#console-input')).toHaveValue('getcurrenttickrate');
  expect(await writes(request)).toHaveLength(0);
  await page.locator('#command-preset').selectOption('0');await page.locator('#command-insert').click();await expect(page.locator('#console-input')).toHaveValue('getmaxtickrate');
  expect(await writes(request)).toHaveLength(0);
});

test('console output filtering and transient command recall work',async({page})=>{
  await ready(page);await nav(page,'console');await page.locator('#console-mode').selectOption('command');
  await page.locator('#console-input').fill('getmaxtickrate');page.once('dialog',d=>d.accept());await page.locator('#console-form button').click();
  await expect(page.locator('#notice')).toContainText('Sent');
  await page.locator('#console-input').press('ArrowUp');await expect(page.locator('#console-input')).toHaveValue('getmaxtickrate');
  await page.locator('#console-filter').fill('no-such-output');await expect(page.locator('#console-output')).toHaveText('');
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain('getmaxtickrate');
});

for(const preset of ['blood','light','contrast']){
  test('theme '+preset+' satisfies text, button, border and focus contrast',async({page})=>{
    await ready(page);await nav(page,'appearance');await page.locator('#color-preset').selectOption(preset);await page.locator('#apply-colors').click();
    const d=await page.evaluate(p=>ModernAdmin.colors.derive(ModernAdmin.colors.presets[p]),preset);
    expect(d.ratios.text).toBeGreaterThanOrEqual(4.5);expect(d.ratios.muted).toBeGreaterThanOrEqual(4.5);expect(d.ratios.button).toBeGreaterThanOrEqual(4.5);expect(d.ratios.focus).toBeGreaterThanOrEqual(3);expect(d.ratios.border).toBeGreaterThanOrEqual(3);
    await page.reload();await expect(page.locator('#connection')).toHaveText('Connected');expect(await page.locator('#color-preset').inputValue()).toBe(preset);
  });
}
test('unreadable custom colors are rejected without changing the active theme',async({page})=>{
  await ready(page);await nav(page,'appearance');
  const before=await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--ink'));
  await page.locator('#color-ink').fill('#100b0d');await expect(page.locator('#apply-colors')).toBeDisabled();await expect(page.locator('#color-report')).toContainText('adjust colors');
  expect(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--ink'))).toBe(before);
});

test('match history observes player joins, leaves, last scores and map changes without private identifiers',async({page,request})=>{
  await request.post('/__session',{form:{roster:JSON.stringify([{name:'Medic',kills:10,score:700,ping:32}])}});
  await ready(page);await nav(page,'history');await page.locator('#remember-matches').check();await refresh(page);
  await request.post('/__session',{form:{roster:JSON.stringify([{name:'Medic',kills:20,score:900},{name:'Support',kills:3,score:400}])}});await refresh(page);
  await request.post('/__session',{form:{roster:JSON.stringify([{name:'Support',kills:7,score:650}])}});await refresh(page);
  await expect(page.locator('#match-list')).toContainText('Leave observed: Medic');
  await request.post('/__session',{form:{map:'KF-Farm',roster:'[]'}});await refresh(page);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('modernadmin:matches:/ServerAdmin/')));
  expect(saved.records).toHaveLength(2);expect(saved.records[0].players.find(p=>p.name==='Medic').stats.score).toBe(900);
  expect(saved.records[0].players.find(p=>p.name==='Medic').stats.kills).toBe(20);
  expect(saved.records[0].players.find(p=>p.name==='Medic').stats.money).toBe(900);
  expect(JSON.stringify(saved)).not.toContain('192.0.2.99');expect((await writes(request))).toHaveLength(0);
  await page.locator('#clear-history').click();await expect(page.locator('.match-card')).toHaveCount(0);
});

test('a sampling gap does not pretend to know exact leave times',async({page,request})=>{
  await ready(page);await nav(page,'history');await page.locator('#remember-matches').check();await refresh(page);
  await page.evaluate(()=>ModernAdmin.history.gap());
  await request.post('/__session',{form:{roster:'[]'}});await refresh(page);
  await expect(page.locator('#match-list')).toContainText('Absent after gap');
  await expect(page.locator('#match-list')).not.toContainText('Leave observed');
});

test('history remains off by default and malicious names render as text',async({page,request})=>{
  await request.post('/__session',{form:{roster:JSON.stringify([{name:'<img src=x onerror=alert(1)>',kills:3}])}});
  await ready(page);expect(await page.evaluate(()=>localStorage.getItem('modernadmin:matches:/ServerAdmin/'))).toBeNull();
  await nav(page,'history');await page.locator('#remember-matches').check();await refresh(page);
  await expect(page.locator('#match-list img')).toHaveCount(0);await expect(page.locator('#match-list')).toContainText('<img src=x');
});

test('recording can be paused and exported without collecting new players',async({page,request})=>{
  await ready(page);await nav(page,'history');await page.locator('#remember-matches').check();await refresh(page);await page.locator('#remember-matches').uncheck();
  await request.post('/__session',{form:{roster:JSON.stringify([{name:'NotRecorded',kills:5}])}});await refresh(page);
  await expect(page.locator('#match-list')).not.toContainText('NotRecorded');
  const download=page.waitForEvent('download');await page.locator('#export-history').click();expect((await download).suggestedFilename()).toBe('kf-match-observations.json');
});
