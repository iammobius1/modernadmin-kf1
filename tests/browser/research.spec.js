// SPDX-License-Identifier: GPL-3.0-only
const {test,expect}=require('@playwright/test');
test('catalog separates execution, meaning and product use without promoting research',async({page,request})=>{
 await ready(page,'console');await page.locator('#catalog-summary').click();await expect(page.locator('#catalog-results tr')).toHaveCount(20);
 await page.locator('#catalog-scope').selectOption('candidate');await page.locator('#catalog-execution').selectOption('response');await page.locator('#catalog-meaning').selectOption('unknown');await page.locator('#catalog-search').fill('bUsedCheats');
 await expect(page.locator('#catalog-results')).toContainText('ONLY class defaults');await expect(page.locator('#catalog-results')).toContainText('Purpose suggested');await expect(page.locator('#catalog-results button')).toHaveCount(0);
 await page.locator('#catalog-search').fill('');await page.locator('#catalog-scope').selectOption('control');await page.locator('#catalog-execution').selectOption('lifecycle');await page.locator('#catalog-meaning').selectOption('observed');
 await expect(page.locator('#catalog-results tr')).toHaveCount(8);await expect(page.locator('#catalog-results')).toContainText('Reboot persistence');await page.locator('#catalog-results button').first().click();expect(await writes(request)).toHaveLength(0);
 expect(await page.locator('#command-preset').textContent()).not.toContain('bUsedCheats');
});
test.beforeEach(async({request})=>request.post('/__reset',{form:{friendly:'1'}}));
async function ready(page,route){await page.goto('/ServerAdmin/');await expect(page.locator('#connection')).toHaveText('Connected');if(route)await page.evaluate(r=>ModernAdmin.admin.navigate(r),route);}
async function writes(request){return(await(await request.get('/__state')).json()).writes;}
test('player controls are grouped and minimum-only submit cannot kick selected players',async({page,request})=>{
  await ready(page,'current_players');await expect(page.locator('#section-content [name=Refresh]')).toHaveCount(0);
  await expect(page.getByRole('group',{name:'Player moderation',exact:true}).locator('[name=kickban]')).toBeVisible();await expect(page.getByRole('group',{name:'Minimum players',exact:true}).locator('[name=SetMinPlayers]')).toBeVisible();
  await page.locator('[name=kick]').check();await page.locator('[name=ban]').check();await page.locator('[name=MinPlayers]').fill('2');page.once('dialog',d=>d.accept());await page.locator('[name=SetMinPlayers]').click();await expect(page.locator('#notice')).toContainText('Request processed');const w=(await writes(request))[0];expect(w.MinPlayers).toEqual(['2']);expect(w.SetMinPlayers).toEqual(['Set']);expect(w.kick).toBeUndefined();expect(w.ban).toBeUndefined();
});
test('global refresh updates the player table and never submits checked actions',async({page,request})=>{
  await ready(page,'current_players');await page.locator('[name=kick]').check();await request.post('/__session',{form:{roster:JSON.stringify([{name:'Replacement Player',score:42}])}});page.once('dialog',d=>d.accept());await page.locator('#refresh').click();await expect(page.locator('#section-content')).toContainText('Replacement Player');expect(await writes(request)).toHaveLength(0);await expect(page.locator('[name=kick]')).not.toBeChecked();
});

test('native numeric moderation keys are isolated from minimum-player submissions in both directions',async({page,request})=>{
  await ready(page,'current_players');
  const nativeKeys=async()=>page.evaluate(()=>{document.querySelector('[name=kick]').name='Kick17';document.querySelector('[name=ban]').name='Ban17';const session=document.createElement('input');session.type='checkbox';session.name='Session17';session.checked=true;document.querySelector('#section-content form').append(session);});
  await nativeKeys();await page.locator('[name=Kick17]').check();await page.locator('[name=Ban17]').check();page.once('dialog',d=>d.accept());await page.locator('[name=SetMinPlayers]').click();await expect(page.locator('#notice')).toContainText('Request processed');
  let sent=(await writes(request))[0];expect(sent.Kick17).toBeUndefined();expect(sent.Ban17).toBeUndefined();expect(sent.Session17).toBeUndefined();expect(sent.SetMinPlayers).toEqual(['Set']);
  await nativeKeys();await page.locator('[name=Kick17]').check();await page.locator('[name=MinPlayers]').fill('3');page.once('dialog',d=>d.accept());await page.locator('[name=kickban]').click();await expect.poll(async()=>(await writes(request)).length).toBe(2);
  sent=(await writes(request))[1];expect(sent.Kick17).toBeDefined();expect(sent.Session17).toBeDefined();expect(sent.MinPlayers).toBeUndefined();expect(sent.SetMinPlayers).toBeUndefined();
});
test('readable output is optional, persistent and text-safe',async({page})=>{
  await ready(page,'console');const raw='> WebAdmin: 0) KFGameType KF-Farm.KFGameType.GameDifficulty = 7.000000\n> Player: <img src=x onerror=alert(1)>';
  await page.evaluate(s=>ModernAdmin.consoleUI.setOutput(s),raw);await expect(page.locator('#console-output')).toHaveText(raw);await page.locator('#console-format').selectOption('readable');await expect(page.locator('#console-output')).toContainText('7 (Hell on Earth)');await expect(page.locator('#console-output img')).toHaveCount(0);await page.locator('#console-format').selectOption('raw');await expect(page.locator('#console-output')).toHaveText(raw);await page.locator('#console-format').selectOption('readable');await page.reload();await expect(page.locator('#console-format')).toHaveValue('readable');
});
for(const mode of ['chat','command'])test('console remembers '+mode+' across a fresh load',async({page})=>{await ready(page,'console');await page.locator('#console-mode').selectOption(mode);await page.reload();await expect(page.locator('#connection')).toHaveText('Connected');await page.evaluate(()=>ModernAdmin.admin.navigate('console'));await expect(page.locator('#console-mode')).toHaveValue(mode);});
test('catalog includes all research, disables excluded entries and inserts verified reads without sending',async({page,request})=>{
  await ready(page,'console');await expect(page.locator('#catalog-summary')).toContainText('1378');await page.locator('#catalog-summary').click();await page.locator('#catalog-scope').selectOption('all');await page.locator('#catalog-search').fill('EnableCheats');await expect(page.locator('#catalog-results')).toContainText('Excluded');await expect(page.locator('#catalog-results button')).toHaveCount(0);
  await page.locator('#catalog-search').fill('getall KFMod.KFGameType GameDifficulty');await page.locator('#catalog-results button').first().click();await expect(page.locator('#console-input')).toHaveValue('getall KFMod.KFGameType GameDifficulty');expect(await writes(request)).toHaveLength(0);expect(await page.locator('#command-preset option').count()).toBe(83);
});
test('query builder accepts explicit reads and rejects command separators',async({page,request})=>{
  await ready(page,'console');await page.locator('#catalog-summary').click();await page.locator('#research-query summary').click();await page.locator('#query-class').fill('KFMod.KFGameType');await page.locator('#query-property').fill('GameDifficulty');await page.locator('#build-query').click();await expect(page.locator('#console-input')).toHaveValue('getall KFMod.KFGameType GameDifficulty');await page.locator('#query-property').fill('GameDifficulty; quit');await page.locator('#build-query').click();await expect(page.locator('#notice')).toContainText('no command separators');expect(await writes(request)).toHaveLength(0);
});
test('validated config templates explain overrides and insert without a server write',async({page,request})=>{
 await ready(page,'console');await page.locator('#catalog-summary').click();await page.locator('#catalog-search').fill('set KFMod.KFGameType MaxPlayers');
 await expect(page.locator('#catalog-results')).toContainText('overrode it to six');await expect(page.locator('#catalog-results')).toContainText('1-6');
 await page.locator('#catalog-results button').click();await expect(page.locator('#console-input')).toHaveValue('set KFMod.KFGameType MaxPlayers <value>');expect(await writes(request)).toHaveLength(0);
 await page.locator('#catalog-search').fill('getall xVoting.xVotingHandler bMapVote');await expect(page.locator('#catalog-results')).toContainText('defaults only');
 await page.locator('#catalog-search').fill('pause');await expect(page.locator('#catalog-results')).toContainText('bAdminCanPause=False');
});
test('all rendered action buttons have tooltip descriptions across core pages',async({page})=>{await ready(page);for(const route of ['console','current_players','current_bots','current_mutators','defaultsframe','defaults_rules','defaults_ippolicy','defaults_votinggameconfig','admins_account','history','appearance']){await page.evaluate(r=>ModernAdmin.admin.navigate(r),route);await expect.poll(()=>page.locator('button:visible,input[type=submit]:visible,input[type=reset]:visible').evaluateAll(nodes=>nodes.filter(n=>!n.title||n.title.length<12).map(n=>n.name||n.id||n.textContent))).toEqual([]);}});
