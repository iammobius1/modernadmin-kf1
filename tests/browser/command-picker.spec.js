const {test,expect}=require('@playwright/test');
test.beforeEach(async({page,request})=>{await request.post('/__reset',{form:{friendly:'1'}});await page.goto('/ServerAdmin/');await expect(page.locator('#connection')).toHaveText('Connected');await page.evaluate(()=>ModernAdmin.admin.navigate('console'));await page.locator('#console-mode').selectOption('command');});
async function writes(request){return(await(await request.get('/__state')).json()).writes;}
test('entry follows output and list opens on command mode, reload and category changes',async({page,request})=>{
 await expect(page.locator('#command-browse')).toHaveCount(0);
 expect(await page.locator('#console-output').evaluate(e=>e.nextElementSibling.id)).toBe('console-form');
 const output=await page.locator('#console-output').boundingBox(),form=await page.locator('#console-form').boundingBox();
 expect(form.y-output.y-output.height).toBeLessThanOrEqual(16);
 await expect(page.locator('#command-picker')).toBeVisible();
 await page.locator('#console-mode').selectOption('chat');await expect(page.locator('#command-library')).toBeHidden();
 await page.locator('#console-mode').selectOption('command');await expect(page.locator('#command-picker')).toBeVisible();
 await page.locator('#command-category').selectOption('compatible');await expect(page.locator('#command-preset option')).toHaveCount(202);
 await page.reload();await expect(page.locator('#connection')).toHaveText('Connected');await page.evaluate(()=>ModernAdmin.admin.navigate('console'));
 await expect(page.locator('#command-picker')).toBeVisible();await expect(page.locator('#command-preset option')).toHaveCount(202);expect(await writes(request)).toHaveLength(0);
});
test('raw output retains blank lines and indentation while the display uses tighter spacing',async({page})=>{
 const raw='> WebAdmin: first\n\n\n  indented value\n> Player: hello';
 await page.evaluate(text=>ModernAdmin.consoleUI.setOutput(text),raw);
 await expect(page.locator('#console-output')).toHaveText(raw,{useInnerText:false});
 const style=await page.locator('#console-output').evaluate(e=>({text:e.textContent,height:e.getBoundingClientRect().height,lineHeight:parseFloat(getComputedStyle(e).lineHeight)}));
 expect(style.text).toBe(raw);expect(style.height).toBeLessThanOrEqual(280);expect(style.lineHeight).toBeLessThan(20);
});
test('picker shows short labels and details only after selection; insert never sends',async({page,request})=>{
 await expect(page.locator('#command-picker')).toBeVisible();
 await expect(page.locator('#command-detail')).toBeHidden();
 expect(await page.locator('#command-preset').textContent()).not.toMatch(/getall|KFMod\.|Does not change gameplay/);
 await page.locator('#command-search').fill('player count');await expect(page.locator('#command-preset').getByRole('option',{name:'Player count - Game (live only)',exact:true})).toHaveCount(1);
 await page.locator('#command-preset').selectOption({label:'Player count - Game (live only)'});
 await expect(page.locator('#command-syntax')).toHaveText('getall KFMod.KFGameType NumPlayers HIDECLASSES');
 await expect(page.locator('#console-input')).toHaveValue('');await expect(page.locator('#command-notes')).not.toHaveAttribute('open');
 await page.locator('#command-insert').click();await expect(page.locator('#command-picker')).toBeVisible();await expect(page.locator('#console-input')).toBeFocused();
 await expect(page.locator('#console-input')).toHaveValue('getall KFMod.KFGameType NumPlayers HIDECLASSES');await expect(page.locator('#command-suggestions')).toBeHidden();
 expect(await writes(request)).toHaveLength(0);
 await page.locator('#console-input').fill('pause');await expect(page.locator('#command-detail')).toBeHidden();
});
test('search supports raw syntax, keyboard insertion, no results and Escape',async({page,request})=>{
 await page.locator('#command-search').fill('getcurrenttickrate');await page.locator('#command-search').press('ArrowDown');
 await expect(page.locator('#command-preset')).toBeFocused();await page.locator('#command-preset').press('Enter');await expect(page.locator('#console-input')).toHaveValue('getcurrenttickrate');
 await page.locator('#command-search').fill('nothing-matches-this');await expect(page.locator('#command-count')).toHaveText('No matching commands');await expect(page.locator('#command-insert')).toBeDisabled();await expect(page.locator('#command-detail')).toBeHidden();
 await page.locator('#command-search').press('Escape');await expect(page.locator('#command-picker')).toBeVisible();await expect(page.locator('#console-input')).toBeFocused();expect(await writes(request)).toHaveLength(0);
});
test('category changes clear picker selection; experimental warning remains visible',async({page,request})=>{
 await page.locator('#command-category').selectOption('experimental');await page.locator('#command-search').fill('shut down');await page.locator('#command-preset').selectOption({label:'Shut down server'});
 await expect(page.locator('#command-summary')).toContainText('SSH');await expect(page.locator('#experimental-warning')).toBeVisible();
 await page.locator('#command-category').selectOption('administration');await expect(page.locator('#command-picker')).toBeVisible();await expect(page.locator('#command-detail')).toBeHidden();await expect(page.locator('#command-insert')).toBeDisabled();await expect(page.locator('#command-search')).toHaveValue('');expect(await writes(request)).toHaveLength(0);
});

test('every offered entry previews specific help and output limits without executing',async({page,request})=>{
 const pageErrors=[];page.on('pageerror',error=>pageErrors.push(error.message));
 for(const [category,total]of [['compatible',202],['experimental',259]]){
  await page.locator('#command-category').selectOption(category);
  const records=await page.locator('#command-preset').evaluate(select=>[...select.options].map(option=>{
   select.value=option.value;select.dispatchEvent(new Event('change'));
   return {command:option.title,label:option.textContent,syntax:document.querySelector('#command-syntax').textContent,
    summary:document.querySelector('#command-summary').textContent,notes:document.querySelector('#command-notes-text').textContent};
  }));
  expect(records).toHaveLength(total);
  for(const row of records){
   expect(row.syntax).toBe(row.command);expect(row.summary.length).toBeGreaterThan(20);expect(row.summary.length).toBeLessThan(200);
   expect(row.summary).not.toMatch(/Results may also include class defaults\.|^Change this setting\.|^Read the class default, which may differ/);
   expect(row.notes).toContain('Readable output:');
   if(row.command.startsWith('set '))expect(row.summary).toContain('until server restart');
  }
 }
 expect(pageErrors).toEqual([]);expect(await writes(request)).toHaveLength(0);await expect(page.locator('#console-input')).toHaveValue('');
});

test('experimental diagnostics explain raw values and setters explain lifecycle limits',async({page,request})=>{
 await page.locator('#command-category').selectOption('experimental');
 await page.locator('#command-preset').selectOption({label:'Stored packet-loss byte - Players'});
 await expect(page.locator('#command-summary')).toContainText('do not interpret it as a measured percentage');
 await page.locator('#command-notes summary').click();await expect(page.locator('#command-notes-text')).toContainText('Keep the raw number');
 await page.locator('#command-preset').selectOption({label:'Set Voting duration - Voting'});
 await expect(page.locator('#command-summary')).toContainText('An active voting timer need not restart');
 await expect(page.locator('#experimental-warning')).toBeVisible();await expect(page.locator('#command-notes')).not.toHaveAttribute('open');
 await page.locator('#command-preset').selectOption({label:'Log native functions'});
 await page.locator('#command-notes summary').click();await expect(page.locator('#command-notes-text')).toContainText('go to the server log');
 expect(await writes(request)).toHaveLength(0);
});
for(const width of [390,1440])test('picker remains bounded at width '+width,async({page})=>{
 await page.setViewportSize({width,height:844});await page.locator('#command-category').selectOption('experimental');
 const box=await page.locator('#command-preset').boundingBox();expect(box.height).toBeLessThanOrEqual(180);expect(box.width).toBeLessThanOrEqual(600);expect(box.x+box.width).toBeLessThanOrEqual(width);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});
