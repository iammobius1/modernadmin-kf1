// SPDX-License-Identifier: GPL-3.0-only
const { test, expect } = require('@playwright/test');
test('player moderation sends selected player actions without minimum-player edits', async ({ page, request }) => {
  await ready(page); await navigate(page, 'current_players');
  await page.locator('[name=kick]').check(); await page.locator('[name=MinPlayers]').fill('2');
  page.once('dialog', d => d.accept()); await page.locator('[name=kickban]').click();
  await expect(page.locator('#notice')).toContainText('Request processed');
  const w = (await writes(request)).at(-1);
  expect(w.kick).toEqual(['17']); expect(w.ban).toBeUndefined(); expect(w.MinPlayers).toBeUndefined(); expect(w.Refresh).toBeUndefined();
});

test('bot quantity action does not submit the separate selection button', async ({ page, request }) => {
  await ready(page); await navigate(page, 'current_bots');
  await page.locator('[name=botaction]').selectOption('Remove'); await page.locator('[name=addnum]').fill('3');
  page.once('dialog', d => d.accept()); await page.locator('[name=addbotnum]').click();
  await expect(page.locator('#notice')).toContainText('Request processed');
  const w = (await writes(request)).at(-1);
  expect(w.botaction).toEqual(['Remove']); expect(w.addnum).toEqual(['3']); expect(w.selectbots).toBeUndefined();
});

test('mutator selection retains the progression warning and confirmation', async ({ page, request }) => {
  await ready(page); await navigate(page, 'current_mutators');
  await expect(page.locator('#section-content')).toContainText('perk progression');
  await page.locator('[name=mutators]').check();
  page.once('dialog', d => d.dismiss()); await page.locator('[name=setmutes]').click(); expect(await writes(request)).toHaveLength(0);
  page.once('dialog', d => d.accept()); await page.locator('[name=setmutes]').click();
  await expect(page.locator('#notice')).toContainText('Request processed');
  expect((await writes(request)).at(-1).mutators).toEqual(['Example.Whitelisted']);
});

test('account privileges and password submit without entering browser storage', async ({ page, request }) => {
  await ready(page); await page.locator('#remember-history').check(); await navigate(page, 'users_edit?edit=DemoAdmin');
  await expect(page.locator('[name=Password]')).toHaveAttribute('type', 'password');
  await page.locator('[name=Password]').fill('new-synthetic-password'); await page.locator('[name=priv_Mm]').check();
  page.once('dialog', d => d.accept()); await page.locator('[name=mod]').click();
  await expect(page.locator('#notice')).toContainText('Request processed');
  const w = (await writes(request)).at(-1);
  expect(w.Password).toEqual(['new-synthetic-password']); expect(w.priv_Mm).toEqual(['True']); expect(w.priv_M).toBeUndefined();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('new-synthetic-password');
});

test('group memberships preserve edited account context and unchecked removals', async ({ page, request }) => {
  await ready(page); await navigate(page, 'users_groups?edit=DemoAdmin');
  await page.locator('[name=Moderators]').check();
  page.once('dialog', d => d.accept()); await page.locator('[name=submit]').click();
  await expect(page.locator('#notice')).toContainText('Request processed');
  const w = (await writes(request)).at(-1);
  expect(w.edit).toEqual(['DemoAdmin']); expect(w.Moderators).toEqual(['True']); expect(w.Operators).toBeUndefined();
});

test('access policy selection preserves row identity and omits the delete action', async ({ page, request }) => {
  await ready(page); await navigate(page, 'defaults_ippolicy'); await page.locator('[name=AcceptDeny]').selectOption('DENY');
  page.once('dialog', d => d.accept()); await page.locator('[name=Update]').click();
  await expect(page.locator('#notice')).toContainText('Request processed');
  const w = (await writes(request)).at(-1);
  expect(w.IpNo).toEqual(['0']); expect(w.AcceptDeny).toEqual(['DENY']); expect(w.IPMask).toEqual(['192.0.2.*']); expect(w.Delete).toBeUndefined();
});

test('restart is never triggered by canceling its confirmation', async ({ page, request }) => {
  await ready(page);
  page.once('dialog', d => d.dismiss()); await page.locator('#restart-level').click(); expect(await writes(request)).toHaveLength(0);
  page.once('dialog', d => d.accept()); await page.locator('#restart-level').click();
  await expect.poll(async () => (await writes(request)).length).toBe(1);
});
test.beforeEach(async ({ request }) => { await request.post('/__reset'); });
async function ready(page) { await page.goto('/ServerAdmin/'); await expect(page.locator('#connection')).toHaveText('Connected'); }
async function navigate(page, route) { await page.evaluate(route => window.ModernAdmin.admin.navigate(route), route); }
async function writes(request) { return (await (await request.get('/__state')).json()).writes; }

for (const route of ['current_game', 'current_players', 'current_mutators', 'current_bots', 'defaultsframe', 'defaults_maps', 'defaults_rules', 'defaults_ippolicy', 'defaults_votinggameconfig', 'adminsframe', 'admins_account', 'users_add', 'users_browse', 'users_edit', 'users_groups', 'users_mgroups', 'groups_add', 'groups_browse', 'groups_edit']) {
  test(`stock feature ${route} is available in the modern shell`, async ({ page, request }) => {
    await ready(page); await navigate(page, route);
    await expect(page.locator(route==='current_game'?'#game-section':'#admin-section')).toBeVisible();
    if(route!=='current_game')await expect(page.locator('#section-content')).not.toBeEmpty();
    expect(await writes(request)).toHaveLength(0);
    expect(page.url()).toContain('/ServerAdmin/');
  });
}
test('map rotation preserves multiple values, hidden session and exact clicked button', async ({ page, request }) => {
  await ready(page); await navigate(page, 'defaults_maps');
  const available=page.getByRole('listbox',{name:'Available maps'});
  await available.getByRole('option',{name:'KF-Farm',exact:true}).click();
  await available.getByRole('option',{name:'KF-Offices',exact:true}).click({modifiers:['Control']});
  page.on('dialog', d => d.accept());
  await page.locator('input[name=MoveMap][value=" > "]').click();
  expect(await writes(request)).toHaveLength(0);
  await page.locator('[name=Save]').click();
  await expect(page.locator('#notice')).toContainText('Request processed');
  const w = (await writes(request))[0];
  expect(w.ExcludeMapsSelect).toEqual(['KF-Farm', 'KF-Offices']);
  expect(w.Session).toEqual(['fixture-session']); expect(w.MoveMap).toEqual([' > ']); expect(w.Save).toBeUndefined();
});
test('voting row forms retain control ownership despite legacy invalid table nesting', async ({ page, request }) => {
  await ready(page); await navigate(page, 'defaults_votinggameconfig');
  await page.locator('[name=Mutators]').selectOption(['Example.A', 'Example.B']);
  page.on('dialog', d => d.accept()); await page.locator('[name=Update]').click();
  await expect(page.locator('#notice')).toContainText('Request processed');
  const w = (await writes(request)).at(-1); expect(w.GameConfigIndex).toEqual(['0']); expect(w.Mutators).toEqual(['Example.A', 'Example.B']); expect(w.New).toBeUndefined();
});
test('settings submit omits unchecked and disabled fields, preserves textarea, hides passwords', async ({ page, request }) => {
  await ready(page); await navigate(page, 'defaults_rules');
  await expect(page.locator('[name=GamePassword]')).toHaveAttribute('type', 'password');
  await page.locator('[name=WelcomeMessage]').fill('A fresh welcome');
  page.on('dialog', d => d.accept()); await page.locator('[name=Save]').click();
  await expect(page.locator('#notice')).toContainText('Request processed');
  const w = (await writes(request)).at(-1); expect(w.WelcomeMessage).toEqual(['A fresh welcome']); expect(w.LockedField).toBeUndefined(); expect(w.FriendlyFire).toBeUndefined();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('synthetic-secret');
});
test('delete link requires confirmation and uses POST; canceled action never reaches handler', async ({ page, request }) => {
  await ready(page); await navigate(page, 'users_browse');
  page.once('dialog', d => d.dismiss()); await page.getByRole('link', { name: 'Delete user' }).click(); expect(await writes(request)).toHaveLength(0);
  page.once('dialog', d => d.accept()); await page.getByRole('link', { name: 'Delete user' }).click();
  await expect.poll(async () => (await writes(request)).length).toBe(1);
  expect((await writes(request))[0].delete).toEqual(['DemoAdmin']);
});
test('unsaved form navigation is cancelable', async ({ page }) => {
  await ready(page); await navigate(page, 'defaults_rules'); await page.locator('[name=ServerName]').fill('Unsaved');
  page.once('dialog', d => d.dismiss()); await page.getByRole('link', { name: 'Overview', exact: true }).click();
  await expect(page.locator('[name=ServerName]')).toHaveValue('Unsaved');
});
test('form reset restores values without saving', async ({ page, request }) => {
  await ready(page); await navigate(page, 'defaults_rules'); await page.locator('[name=ServerName]').fill('Edited');
  await page.locator('input[type=reset]').click(); await expect(page.locator('[name=ServerName]')).toHaveValue('Community Killing Floor'); expect(await writes(request)).toHaveLength(0);
});
test('sanitizer drops scripts, media, handlers, foreign form targets and DOM-clobbering IDs', async ({ page, request }) => {
  await ready(page);
  await page.route('**/ServerAdmin/current_players', route => route.fulfill({ contentType: 'text/html', body: '<script>window.pwned=1</script><img src="https://example.invalid/track"><svg onload="window.pwned=2"></svg><div id="notice">safe text</div><a href="javascript:alert(1)">bad</a><form action="https://example.invalid/steal"><input name="password" value="fake"><button type="submit">Save</button></form>' }));
  await navigate(page, 'current_players');
  await expect(page.locator('#section-content script, #section-content img, #section-content svg')).toHaveCount(0);
  expect(await page.evaluate(() => window.pwned)).toBeUndefined();
  await expect(page.locator('#notice')).toHaveCount(1);
  await page.locator('#section-content button').click(); await expect(page.locator('#notice')).toContainText('Unsupported form target'); expect(await writes(request)).toHaveLength(0);
});
test('autorefresh updates values without page navigation, preserves map draft and records bounded local samples', async ({ page, request }) => {
  await ready(page); await page.clock.install();
  await navigate(page,'current_game');
  await page.locator('#remember-history').check(); await page.locator('#map-select').selectOption('KF-Farm');
  await navigate(page,'overview');
  await page.locator('#auto-refresh').selectOption('5'); await page.locator('h1').click();
  await request.post('/__players', { form: { count: '4' } });
  await page.clock.runFor(5100); await expect(page.locator('#player-count')).toHaveText('4');
  await expect(page.locator('#map-select')).toHaveValue('KF-Farm');
  expect(await writes(request)).toHaveLength(0);
  const data = await page.evaluate(() => JSON.parse(localStorage.getItem('modernadmin:v2:/ServerAdmin/')));
  expect(data.samples.at(-1).players).toBe(4); expect(JSON.stringify(data)).not.toContain('Demo Medic');
  await navigate(page, 'history'); await expect(page.locator('#history-rows tr')).toHaveCount(1);
  await page.locator('#clear-history').click(); await expect(page.locator('#history-rows tr')).toHaveCount(0);
});
test('background polling pauses for edits and a hidden tab', async ({ page, request }) => {
  await ready(page); await page.clock.install(); await page.locator('#auto-refresh').selectOption('5');
  await navigate(page, 'defaults_rules'); await page.locator('[name=ServerName]').fill('draft');
  const before = (await (await request.get('/__state')).json()).reads.length;
  await page.clock.runFor(11000); expect((await (await request.get('/__state')).json()).reads.length).toBe(before);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.clock.runFor(11000); expect((await (await request.get('/__state')).json()).reads.length).toBe(before);
});
test('storage corruption/unavailability does not break administration', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw Error('disabled'); } }); });
  await ready(page); await page.locator('#remember-history').check(); await page.locator('#refresh').click();
  await navigate(page, 'history'); await expect(page.locator('#history-storage')).toContainText('in memory');
});
test('history preferences persist, old samples expire and oversized histories are capped', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('modernadmin:v2:/ServerAdmin/', JSON.stringify({ interval: 0, history: true, samples: [{ time: 1, map: 'expired', players: 1 }, ...Array.from({ length: 350 }, () => ({ time: Date.now(), map: 'KF-Farm', players: 2 }))] })));
  await ready(page); await navigate(page, 'history'); await expect(page.locator('#history-rows tr')).toHaveCount(300); await expect(page.locator('#history-rows')).not.toContainText('expired');
});
test('console sends chat and commands without confirmation and stores neither', async ({ page, request }) => {
  const dialogs=[];page.on('dialog',async d=>{dialogs.push(d.message());await d.dismiss();});
  await ready(page); await navigate(page, 'console'); await page.locator('#console-input').fill('Hello fixture'); await page.locator('#console-form button[type=submit]').click();
  await expect(page.locator('#console-output')).toContainText('Hello fixture');
  await page.locator('#console-mode').selectOption('command'); await page.locator('#console-input').fill('get engine.test secret');
  await page.locator('#console-form button[type=submit]').click(); await expect.poll(async()=>(await writes(request)).length).toBe(2);expect(dialogs).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('Hello fixture');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('get engine.test secret');
});
test('HTTP auth failure is visible and disables mutation controls', async ({ page }) => {
  await page.route('**/ServerAdmin/current_game', r => r.fulfill({ status: 403, body: 'Forbidden' }));
  await page.goto('/ServerAdmin/'); await expect(page.locator('#notice')).toContainText('HTTP 403'); await expect(page.locator('#change-map')).toBeDisabled();
});
test('mutation transport failure is not automatically retried', async ({ page, request }) => {
  await ready(page); let attempts = 0;
  await navigate(page,'current_game');
  await page.route('**/ServerAdmin/current_game', r => { if (r.request().method() === 'POST') { attempts++; return r.abort(); } return r.continue(); });
  await page.locator('#change-map').click(); await page.locator('#confirm-map').click();
  await expect(page.locator('#notice')).toHaveAttribute('data-error', 'true'); expect(attempts).toBe(1); expect(await writes(request)).toHaveLength(0);
});
