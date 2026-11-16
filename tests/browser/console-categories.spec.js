const categories=require('../../src/command-evidence.js').categories;
// SPDX-License-Identifier: GPL-3.0-only
const {test,expect}=require('@playwright/test');
test.beforeEach(async({request})=>request.post('/__reset',{form:{friendly:'1'}}));
async function ready(page){await page.goto('/ServerAdmin/');await expect(page.locator('#connection')).toHaveText('Connected');await page.evaluate(()=>ModernAdmin.admin.navigate('console'));await page.locator('#console-mode').selectOption('command');}
async function writes(request){return(await(await request.get('/__state')).json()).writes;}

test('administration is the default, remains a shortlist and remembers selection without sending',async({page,request})=>{
 await ready(page);await expect(page.locator('#command-category')).toHaveValue('administration');
 await expect(page.locator('#command-browse')).toHaveCount(0);
 await expect(page.locator('#command-preset option')).toHaveCount(27);
 await page.locator('#console-input').fill('NAMECOUNT');await expect(page.locator('#command-suggestions')).toBeHidden();
 await page.locator('#command-category').selectOption('compatible');await page.locator('#console-input').focus();
 await expect(page.locator('#command-suggestions')).toContainText('Engine name count');
 await expect(page.locator('#command-preset option')).toHaveCount(categories.compatible.commands.length);
 await page.locator('#command-category').selectOption('administration');await page.locator('#command-preset').selectOption('0');await page.locator('#command-insert').click();
 await expect(page.locator('#console-input')).toHaveValue('getmaxtickrate');
 await page.reload();await expect(page.locator('#connection')).toHaveText('Connected');await page.evaluate(()=>ModernAdmin.admin.navigate('console'));
 await expect(page.locator('#command-category')).toHaveValue('administration');await expect(page.locator('#experimental-warning')).toBeHidden();
 await expect(page.locator('#console-input')).toHaveValue('');expect(await writes(request)).toHaveLength(0);
});

test('existing compatible and experimental preferences survive the addition of administration',async({page})=>{
 for(const category of ['compatible','experimental']){
  await ready(page);await page.locator('#command-category').selectOption(category);await page.reload();
  await expect(page.locator('#connection')).toHaveText('Connected');await page.evaluate(()=>ModernAdmin.admin.navigate('console'));
  await expect(page.locator('#command-category')).toHaveValue(category);
 }
});

test('research UI and catalog payload are absent while console remains usable',async({page,request})=>{
 const response=await page.goto('/ServerAdmin/');const html=await response.text();
 expect(html).not.toMatch(/loadCommandData|DecompressionStream|id="command-catalog"|id="research-query"/);
 await expect(page.locator('#connection')).toHaveText('Connected');await page.evaluate(()=>ModernAdmin.admin.navigate('console'));
 await expect(page.locator('#command-catalog,#research-query,#catalog-results')).toHaveCount(0);
 expect(await page.evaluate(()=>typeof ModernAdmin.commandData)).toBe('undefined');
 expect(await writes(request)).toHaveLength(0);
});
test('three headless command categories filter both presets and keyboard suggestions without sending',async({page,request})=>{
 await ready(page);await expect(page.locator('#command-category option')).toHaveText(['Server administration','Whitelist-compatible','Experimental']);await expect(page.locator('#command-preset option')).toHaveCount(categories.administration.commands.length);await expect(page.locator('#experimental-warning')).toBeHidden();
 await page.locator('#console-input').fill('KillZeds');await expect(page.locator('#command-suggestions')).toBeHidden();
 await page.locator('#command-category').selectOption('experimental');await expect(page.locator('#experimental-warning')).toBeVisible();await expect(page.locator('#experimental-warning')).toContainText('until the server process restarts');await expect(page.locator('#command-preset option')).toHaveCount(categories.experimental.commands.length);
 await page.locator('#console-input').focus();await expect(page.locator('#command-suggestions')).toContainText('Kill remaining zeds');await page.locator('#console-input').press('Tab');await expect(page.locator('#console-input')).toHaveValue('KillZeds');expect(await writes(request)).toHaveLength(0);
 const options=await page.locator('#command-preset').textContent();expect(options).not.toMatch(/RENDEREMULATE|MyForceAddBot|MEMSTAT|GSPYLITE|GETPING/);
 await page.locator('#command-category').selectOption('compatible');await expect(page.locator('#experimental-warning')).toBeHidden();await page.locator('#console-input').fill('pause');await page.locator('#console-input').press('Tab');await expect(page.locator('#console-input')).toHaveValue('pause');expect(await writes(request)).toHaveLength(0);
});
test('experimental warning persists on reload and is hidden in chat mode',async({page})=>{
 await ready(page);await page.locator('#command-category').selectOption('experimental');await page.reload();await expect(page.locator('#connection')).toHaveText('Connected');await page.evaluate(()=>ModernAdmin.admin.navigate('console'));await expect(page.locator('#command-category')).toHaveValue('experimental');await expect(page.locator('#experimental-warning')).toBeVisible();await expect(page.locator('#console-input')).toHaveAttribute('aria-describedby',/experimental-warning/);
 await page.locator('#console-mode').selectOption('chat');await expect(page.locator('#experimental-warning')).toBeHidden();await page.locator('#console-mode').selectOption('command');await expect(page.locator('#experimental-warning')).toBeVisible();
});
test('experimental send needs no dialog and history recalls its warning without persisting command text',async({page,request})=>{
 await ready(page);const dialogs=[];page.on('dialog',async d=>{dialogs.push(d.message());await d.dismiss();});await page.locator('#command-category').selectOption('experimental');
 await page.locator('#command-preset').selectOption({label:'Kill remaining zeds'});await page.locator('#command-insert').click();expect(await writes(request)).toHaveLength(0);await page.locator('#console-form button').click();await expect.poll(async()=>(await writes(request)).length).toBe(1);expect((await writes(request))[0].SendText).toEqual(['KillZeds']);expect(dialogs).toEqual([]);
 await expect(page.locator('#console-input')).toHaveValue('');await page.locator('#command-category').selectOption('compatible');await page.locator('#console-input').focus();await page.locator('#console-input').press('ArrowUp');await expect(page.locator('#console-input')).toHaveValue('KillZeds');await expect(page.locator('#command-category')).toHaveValue('experimental');await expect(page.locator('#experimental-warning')).toBeVisible();
 expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain('KillZeds');await page.reload();await expect(page.locator('#console-input')).toHaveValue('');
});
