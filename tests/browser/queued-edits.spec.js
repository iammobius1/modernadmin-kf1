// SPDX-License-Identifier: GPL-3.0-only
const {test,expect}=require('@playwright/test');
test.beforeEach(async({request})=>request.post('/__reset',{form:{friendly:'1'}}));
async function ready(page,route){await page.goto('/ServerAdmin/');await expect(page.locator('#connection')).toHaveText('Connected');if(route)await page.evaluate(r=>ModernAdmin.admin.navigate(r),route);}
async function writes(request){return (await(await request.get('/__state')).json()).writes;}
async function queue(page){await page.getByRole('listbox',{name:'Maps in rotation'}).getByText('KF-BioticsLab',{exact:true}).click();await page.locator('[name=MoveMap][value=Up]').click();}
test('fresh console page restores command library and offers suggestions on empty focus',async({page})=>{
  await ready(page,'console');await page.locator('#console-mode').selectOption('command');await page.reload();await expect(page.locator('#connection')).toHaveText('Connected');await page.evaluate(()=>ModernAdmin.admin.navigate('console'));
  await expect(page.locator('#command-library')).toBeVisible();await page.locator('#console-input').focus();await expect(page.locator('#command-suggestions')).toContainText('Tick rate limit');
});
test('restored browser select is synchronized when console opens',async({page})=>{await ready(page);await page.evaluate(()=>document.querySelector('#console-mode').value='command');await page.evaluate(()=>ModernAdmin.admin.navigate('console'));await expect(page.locator('#command-library')).toBeVisible();});
test('console reply filter persists and does not erase underlying output',async({page})=>{
  await ready(page,'console');await page.evaluate(()=>ModernAdmin.consoleUI.setOutput('> WebAdmin: 4.000000\ncontinued value\n> Demo: Hello\n> WebAdmin: ERROR test'));
  await page.locator('#console-output-mode').selectOption('chat');await expect(page.locator('#console-output')).toHaveText('> Demo: Hello');
  await page.locator('#console-output-mode').selectOption('replies');await expect(page.locator('#console-output')).toContainText('continued value');await expect(page.locator('#console-output')).not.toContainText('Hello');
  await page.reload();await expect(page.locator('#console-output-mode')).toHaveValue('replies');
});
test('cancel apply keeps draft and sends no write',async({page,request})=>{await ready(page,'defaults_maps');await queue(page);page.once('dialog',d=>d.dismiss());await page.locator('[name=Save]').click();expect(await writes(request)).toHaveLength(0);await expect(page.getByText('Discard queued edits (1)')).toBeVisible();});
test('apply detects another administrator changing the rotation',async({page,request})=>{
  await ready(page,'defaults_maps');await queue(page);
  await request.post('/ServerAdmin/defaults_maps',{headers:{'Content-Type':'application/x-www-form-urlencoded'},data:'MoveMap=%3C%3C'});
  page.once('dialog',d=>d.accept());await page.locator('[name=Save]').click();await expect(page.locator('#notice')).toContainText('changed since it was loaded');expect(await writes(request)).toHaveLength(1);
});
test('uncertain apply is not retried or saved',async({page,request})=>{
  await ready(page,'defaults_maps');await queue(page);let attempts=0;
  await page.route('**/ServerAdmin/defaults_maps',r=>{if(r.request().method()==='POST'){attempts++;return r.abort();}return r.continue();});
  page.on('dialog',d=>d.accept());await page.locator('[name=Save]').click();await expect(page.locator('#notice')).toContainText('Nothing was retried');await page.locator('[name=Save]').click();await expect(page.locator('#notice')).toContainText('earlier apply');expect(attempts).toBe(1);expect(await writes(request)).toHaveLength(0);
});
test('multiple local edits apply once and preserve hidden context without travel',async({page,request})=>{
  await ready(page,'defaults_maps');await queue(page);await page.locator('[name=MoveMap][value=Down]').click();expect(await writes(request)).toHaveLength(0);
  page.once('dialog',d=>d.accept());await page.locator('[name=Use]').click();await expect(page.locator('#notice')).toContainText('Request processed');const w=await writes(request);expect(w).toHaveLength(3);expect(w[2].Use).toEqual(['Apply & use']);for(const op of w){expect(op.MapListNum).toEqual(['0']);expect(op.Session).toEqual(['fixture-session']);expect(op.SwitchMap).toBeUndefined();}
});
test('diagnostics uses 25 requests and names active difficulty',async({page})=>{
  await ready(page);const requests=[];page.on('request',r=>{if(r.url().includes('/ServerAdmin/'))requests.push(r);});await page.locator('#read-diagnostics').click();await expect(page.locator('#diagnostic-state')).toContainText(' - sampled ');await expect(page.locator('#diagnostic-values')).toContainText('4 - Hard');expect(requests).toHaveLength(25);expect(requests.filter(r=>r.method()==='POST')).toHaveLength(11);
});
test('artwork toggles persist, missing assets fall back and external paths are rejected',async({page})=>{
  await page.route('**/images/**',r=>r.fulfill({status:404,body:''}));await ready(page,'appearance');await expect(page.locator('#game-logo')).toBeHidden();await expect(page.locator('.brand-mark')).toBeVisible();await expect(page.locator('#game-poster')).toBeHidden();
  await page.locator('#art-logo').uncheck();await page.locator('#art-characters').uncheck();await page.locator('#art-favicon').uncheck();await page.locator('#artwork-form button').click();await page.reload();await expect(page.locator('#art-logo')).not.toBeChecked();await expect(page.locator('link[rel=icon]')).not.toHaveAttribute('href');
  await page.evaluate(()=>ModernAdmin.admin.navigate('appearance'));await page.locator('#art-poster').fill('https://example.com/art.jpg');await page.locator('#artwork-form button').click();await expect(page.locator('#notice')).toContainText('External images are not loaded');
});
test('installed artwork fits its reserved space and never covers controls',async({page})=>{
  // Original test drawing, not a redistributed game asset.
  await page.route('**/images/**',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="570" height="460"><rect width="570" height="460" fill="#700"/><text x="60" y="230" fill="white">DEMO ART</text></svg>'}));
  await ready(page);await expect(page.locator('#game-logo')).toBeVisible();await expect(page.locator('#game-poster')).toBeVisible();const nav=await page.locator('aside nav').boundingBox(),art=await page.locator('#game-poster').boundingBox();expect(art.y).toBeGreaterThan(nav.y+nav.height);expect(art.width).toBeLessThan(240);
});
