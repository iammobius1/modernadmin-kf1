const categories=require('../../src/command-evidence.js').categories;
// SPDX-License-Identifier: GPL-3.0-only
const {test,expect}=require('@playwright/test');
const {presets}=require('../../src/themes.js');
test.beforeEach(async({request})=>{await request.post('/__reset',{form:{friendly:'1'}});});
async function ready(page){await page.goto('/ServerAdmin/');await expect(page.locator('#connection')).toHaveText('Connected');}
async function nav(page,route){await page.evaluate(r=>ModernAdmin.admin.navigate(r),route);}
async function writes(request){return (await(await request.get('/__state')).json()).writes;}
const available=page=>page.getByRole('listbox',{name:'Available maps'});
const rotation=page=>page.getByRole('listbox',{name:'Maps in rotation'});

test('refresh starts after a map load while the interval dropdown retains focus',async({page,request})=>{
  await ready(page);await page.clock.install();await nav(page,'current_game');
  await page.locator('#map-select').selectOption('KF-Farm');await page.locator('#change-map').click();await page.locator('#confirm-map').click();
  await expect(page.locator('#notice')).toContainText('Session-load request sent');
  await page.locator('#auto-refresh').selectOption('5');await page.locator('#auto-refresh').focus();
  await page.clock.runFor(5100);await expect(page.locator('#connection')).toHaveText('Connected');await expect(page.locator('#change-map')).toBeEnabled();
  expect(await page.locator('#current-map').textContent()).toBe('KF-Farm');expect(await writes(request)).toHaveLength(1);
});
test('background polling preserves option and scoreboard nodes without disabling controls',async({page})=>{
  await ready(page);await nav(page,'current_game');await page.clock.install();
  await page.evaluate(()=>{window.originalOption=document.querySelector('#map-select option');window.originalRow=document.querySelector('#players tr');window.disabledDuringPoll=[];new MutationObserver(()=>disabledDuringPoll.push(document.querySelector('#change-map').disabled)).observe(document.querySelector('#change-map'),{attributes:true,attributeFilter:['disabled']});});
  await page.locator('#auto-refresh').selectOption('5');await page.locator('#auto-refresh').focus();await page.clock.runFor(5100);
  await expect.poll(()=>page.evaluate(()=>ModernAdmin.state.busy)).toBe(false);
  expect(await page.evaluate(()=>({option:originalOption===document.querySelector('#map-select option'),row:originalRow===document.querySelector('#players tr'),disabled:disabledDuringPoll.some(Boolean)}))).toEqual({option:true,row:true,disabled:false});
});
test('configuration subsections are labeled and active tab updates',async({page})=>{
  await ready(page);await nav(page,'defaultsframe');await expect(page.getByRole('navigation',{name:'Configuration sections'})).toBeVisible();
  await expect(page.locator('.section-organizer a[aria-current=page]')).toHaveText('Maps');
  await page.locator('.section-organizer').getByText('Game',{exact:true}).click();await expect(page.locator('.section-organizer a[aria-current=page]')).toHaveText('Game');
  const form=await page.locator('.menu-form').boundingBox(),tabs=await page.locator('.section-organizer').boundingBox();expect(tabs.y).toBeGreaterThanOrEqual(form.y+form.height);
});
test('rotation controls explain persistence and keep arrows between the lists',async({page})=>{
  await ready(page);await nav(page,'defaults_maps');
  for(const name of ['View','Save','Use','New','Delete'])await expect(page.locator('[name='+name+']')).toHaveAttribute('title',/.{20}/);
  await expect(page.locator('.rotation-help')).toContainText('use saves and activates');
  const a=await available(page).boundingBox(),b=await rotation(page).boundingBox(),arrows=await page.locator('.rotation-transfer').boundingBox();expect(arrows.x).toBeGreaterThan(a.x+a.width);expect(arrows.x+arrows.width).toBeLessThan(b.x);
});
test('Ctrl selection drags multiple maps in one stock request',async({page,request})=>{
  await ready(page);await nav(page,'defaults_maps');const list=available(page);
  await list.getByText('KF-Farm',{exact:true}).click();await list.getByText('KF-Foundry',{exact:true}).click({modifiers:['Control']});
  await expect(list.locator('[aria-selected=true]')).toHaveCount(2);
  await list.getByText('KF-Farm',{exact:true}).dragTo(rotation(page));
  await expect(page.getByText('Discard queued edits (1)')).toBeVisible();expect(await writes(request)).toHaveLength(0);
  page.once('dialog',d=>d.accept());await page.locator('[name=Save]').click();
  await expect(page.locator('#notice')).toContainText('Request processed');const w=await writes(request);expect(w).toHaveLength(2);expect(w[0].ExcludeMapsSelect).toEqual(['KF-Farm','KF-Foundry']);expect(w[0].MoveMap).toEqual([' > ']);expect(w[0].Session).toEqual(['fixture-session']);
  await expect(rotation(page).getByText('KF-Farm',{exact:true})).toBeVisible();
});
test('Shift range and keyboard selection preserve repeated form values',async({page,request})=>{
  await ready(page);await nav(page,'defaults_maps');const list=available(page);
  await list.getByText('KF-Farm',{exact:true}).click();await list.getByText('KF-Foundry',{exact:true}).click({modifiers:['Shift']});await expect(list.locator('[aria-selected=true]')).toHaveCount(3);
  await list.press('Home');await list.press('Shift+ArrowDown');await expect(list.locator('[aria-selected=true]')).toHaveCount(2);
  await page.locator('[name=MoveMap][value=" > "]').click();expect(await writes(request)).toHaveLength(0);page.once('dialog',d=>d.accept());await page.locator('[name=Save]').click();await expect(page.locator('#notice')).toContainText('Request processed');expect((await writes(request))[0].ExcludeMapsSelect).toEqual(['KF-Farm','KF-Offices']);
});
test('rotation drop submits ordering without loading a map',async({page,request})=>{
  await ready(page);await nav(page,'defaults_maps');
  await rotation(page).getByText('KF-BioticsLab',{exact:true}).dragTo(rotation(page).getByText('KF-WestLondon',{exact:true}));
  await expect(page.getByText('Discard queued edits (1)')).toBeVisible();expect(await writes(request)).toHaveLength(0);page.once('dialog',d=>d.accept());await page.locator('[name=Save]').click();
  await expect(page.locator('#notice')).toContainText('Request processed');const w=await writes(request);expect(w).toHaveLength(2);expect(w[0].MoveMap).toEqual(['Up']);expect(w[0].MoveMapCount).toEqual(['1']);expect(w[0].IncludeMapsSelect).toEqual(['KF-BioticsLab']);expect(w[0].SwitchMap).toBeUndefined();
  await expect(rotation(page).getByRole('option').first()).toHaveText('KF-BioticsLab');
});
test('discarding a drop leaves the server and restores lists unchanged',async({page,request})=>{
  await ready(page);await nav(page,'defaults_maps');await available(page).getByText('KF-Farm',{exact:true}).dragTo(rotation(page));await page.getByText('Discard queued edits (1)').click();expect(await writes(request)).toHaveLength(0);await expect(available(page).getByText('KF-Farm',{exact:true})).toBeVisible();
});
test('diagnostics are on demand, read only and use live actor values',async({page,request})=>{
  await ready(page);await expect(page.locator('#diagnostic-values dd')).toHaveCount(0);await page.locator('#read-diagnostics').click();await expect(page.locator('#diagnostic-state')).toContainText(' - sampled ');
  await expect(page.locator('#diagnostic-values')).not.toContainText('Unavailable');
  await expect(page.locator('#diagnostic-values')).toContainText('59.50 Hz');await expect(page.locator('#diagnostic-values')).toContainText('24');await expect(page.locator('#diagnostic-values')).toContainText('Yes');expect(await writes(request)).toHaveLength(0);
});
test('console library can find properties by keyword without running them',async({page,request})=>{
  await ready(page);await nav(page,'console');await page.locator('#console-mode').selectOption('command');await page.locator('#console-input').fill('trading');await expect(page.locator('#command-suggestions')).toContainText('Trader open');await page.locator('#console-input').press('Tab');await expect(page.locator('#console-input')).toHaveValue('getall KFMod.KFGameType bTradingDoorsOpen');expect(await writes(request)).toHaveLength(0);expect(await page.locator('#command-preset option').count()).toBe(categories.administration.commands.length);
});
test('minimum players explains the bot target beside its control',async({page})=>{await ready(page);await nav(page,'current_players');await expect(page.locator('.field-help')).toContainText('Bot-fill target');await expect(page.locator('.field-help')).toContainText('not a minimum number of humans');});
test('scoreboard column headings align with their data cells',async({page})=>{
  await ready(page);
  const cells=await page.locator('.scoreboard table').evaluate(t=>({heads:[...t.querySelectorAll('th')].map(c=>c.getBoundingClientRect().x),values:[...t.querySelector('tbody tr').cells].map(c=>c.getBoundingClientRect().x)}));
  cells.heads.forEach((x,i)=>expect(Math.abs(x-cells.values[i])).toBeLessThan(1));
});
for(const preset of Object.keys(presets).filter(p=>!['blood','light','contrast'].includes(p)))test('theme '+preset+' applies and persists',async({page})=>{
  await ready(page);await nav(page,'appearance');await page.locator('#color-preset').selectOption(preset);await expect(page.locator('#apply-colors')).toBeEnabled();await page.locator('#apply-colors').click();await page.reload();await expect(page.locator('#connection')).toHaveText('Connected');expect(await page.locator('#color-preset').inputValue()).toBe(preset);expect(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg'))).toBe(presets[preset].bg);
});
