// SPDX-License-Identifier: GPL-3.0-only
const {test,expect}=require('@playwright/test');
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

test('readable values use returned KF classes and Raw restores the exact shared output',async({page,request})=>{
 await ready(page,'console');
 const raw='> WebAdmin: 0) KFPlayerReplicationInfo KF-Farm.Player0.Score = 1250\n> WebAdmin: 0) KFPlayerReplicationInfo KF-Farm.Player0.Ping = 12\n> WebAdmin: 0) KFGameType KF-Farm.Game.KFGameLength = 2\n> WebAdmin: 0) KFGameType KF-Farm.Game.MaxMonsters = 30\n> WebAdmin: 60.000000';
 await page.evaluate(text=>ModernAdmin.consoleUI.setOutput(text),raw);await page.locator('#console-format').selectOption('readable');
 await expect(page.locator('#console-output')).toContainText('Cash: 1250');await expect(page.locator('#console-output')).toContainText('approximately 48 ms (raw: 12)');
 await expect(page.locator('#console-output')).toContainText('Game length: Long (2)');await expect(page.locator('#console-output')).toContainText('Max monsters (game state): 30');
 await expect(page.locator('#console-output')).toContainText('> WebAdmin: 60.000000');await page.locator('#console-format').selectOption('raw');
 expect(await page.locator('#console-output').textContent()).toBe(raw);expect(await writes(request)).toHaveLength(0);
});

test('expanded readable meanings and picker descriptions preserve raw output without requests',async({page,request})=>{
 await ready(page,'console');await page.locator('#console-mode').selectOption('command');
 await page.locator('#command-category').selectOption('compatible');
 const rows=[
  ['xVotingHandler','MidGameVotePercent','51'],['KFGameType','TimeLimit','20'],
  ['LevelInfo','PauseDelay','45'],['LevelInfo','NetMode','NM_DedicatedServer'],
  ['KFGameType','ZedTimeSlomoScale','0.200000'],['KFPlayerReplicationInfo','PlayerHealth','0'],
  ['KFGameReplicationInfo','EndGameType','2'],['KFGameReplicationInfo','ServerName','True'],
  ['KFGameReplicationInfo','ServerName','ET_None'],['OtherMod.KFGameType','GameDifficulty','7']
 ];
 const raw=rows.map(([type,property,value])=>'> WebAdmin: 0) '+type+' KF-Farm.Object0.'+property+' = '+value).join('\n');
 await page.evaluate(text=>ModernAdmin.consoleUI.setOutput(text),raw);await page.locator('#console-format').selectOption('readable');
 for(const text of ['Mid-game vote participation: 51%','Configured time limit: 20 minutes','Pause start (level clock): 45 seconds on game clock',
  'Network mode: Dedicated server (NM_DedicatedServer)','Zed Time speed scale: 0.200000x (20%)','Health (sampled): 0',
  'Match result: Win (2)','Server name: True','Server name: ET_None','Game Difficulty: 7'])await expect(page.locator('#console-output')).toContainText(text);
 await page.locator('#command-search').fill('no pawn');
 await expect(page.locator('#command-preset option')).toHaveCount(1);
 await page.locator('#command-preset').selectOption({label:'Health (sampled) - Players'});
 await expect(page.locator('#command-summary')).toContainText('Zero also occurs when the player has no pawn.');
 await expect(page.locator('#command-syntax')).toHaveText('getall KFMod.KFPlayerReplicationInfo PlayerHealth');
 await page.locator('#command-search').fill('');
 await page.locator('#command-preset').selectOption({label:'Configured time limit - Game'});
 await expect(page.locator('#command-summary')).toContainText('minutes, not the remaining clock');
 await page.locator('#console-input').fill('no pawn');
 await expect(page.locator('#command-suggestions')).toContainText('Health (sampled) - Players');
 await page.locator('#console-format').selectOption('raw');expect(await page.locator('#console-output').textContent()).toBe(raw);
 expect(await writes(request)).toHaveLength(0);
});


test('appearance confirmation explains process restriction and cancelling sends no mutation',async({page,request})=>{
 await ready(page,'current_game');await expect(page.locator('#appearance-progression')).toContainText('until the server process restarts');await page.locator('#include-theme').check();await page.locator('#change-map').click();
 await expect(page.locator('#confirmation-text')).toContainText('Loading the next map does not clear');await page.locator('#confirmation button[value=cancel]').click();expect(await writes(request)).toHaveLength(0);
 await page.locator('#include-theme').uncheck();await page.locator('#change-map').click();await expect(page.locator('#confirmation-text')).not.toContainText('raw SET');await page.locator('#confirmation button[value=cancel]').click();expect(await writes(request)).toHaveLength(0);
});

test('all rendered action buttons have tooltip descriptions across core pages',async({page})=>{await ready(page);for(const route of ['console','current_players','current_bots','current_mutators','defaultsframe','defaults_rules','defaults_ippolicy','defaults_votinggameconfig','admins_account','history','appearance']){await page.evaluate(r=>ModernAdmin.admin.navigate(r),route);await expect.poll(()=>page.locator('button:visible,input[type=submit]:visible,input[type=reset]:visible').evaluateAll(nodes=>nodes.filter(n=>!n.title||n.title.length<12).map(n=>n.name||n.id||n.textContent))).toEqual([]);}});
