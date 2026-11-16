// SPDX-License-Identifier: GPL-3.0-only
const {test}=require('node:test'),assert=require('node:assert/strict');
const {friendly}=require('../../src/console-format.js');
test('readable mode distinguishes defaults from live objects and labels difficulty',()=>{const s=friendly('> WebAdmin: 0) Class KFMod.KFGameType.GameDifficulty = 2.0000001) KFGameType KF-Farm.KFGameType.GameDifficulty = 5.000000');assert.match(s,/2 \(Normal\).*class default/);assert.match(s,/5 \(Suicidal\).*object: KF-Farm/);});
test('readable mode explains boolean and timing properties without inventing totals',()=>{assert.match(friendly('> WebAdmin: 0) KFGameType KF-Farm.KFGameType.bTradingDoorsOpen = False'),/Trader doors open: No/);assert.match(friendly('> WebAdmin: 0) KFGameReplicationInfo KF-Farm.KFGameReplicationInfo.TimeToNextWave = 40'),/40 seconds/);assert.match(friendly('> WebAdmin: 0) KFGameType KF-Farm.KFGameType.ZombiesKilled = 20'),/killed this wave: 20/);});
test('readable mode preserves chat, unknown output, markup-looking strings and unattributed numbers',()=>{for(const s of ['> Player: 0) Class KFMod.KFGameType.GameDifficulty = 7','> WebAdmin: 60.000000','> WebAdmin: unknown <img onerror=alert(1)>','> Player: getmaxtickrate'])assert.equal(friendly(s),s);});
test('unknown difficulty values remain explicit',()=>assert.match(friendly('> WebAdmin: 0) KFGameType KF-Farm.KFGameType.GameDifficulty = 6'),/6 \(custom \/ unknown\)/));

const reply=(type,field,value)=>'> WebAdmin: 0) '+type+' KF-Farm.SomeObject.'+field+' = '+value;
test('cash and ping conversions apply to returned KF player classes only',()=>{
 assert.match(friendly(reply('KFPlayerReplicationInfo','Score','1250')),/Cash: 1250/);
 assert.match(friendly(reply('KFMod.KFPlayerReplicationInfo','Ping','12')),/Ping: approximately 48 ms \(raw: 12\)/);
 for(const type of ['PlayerReplicationInfo','OtherMod.KFPlayerReplicationInfo','CustomPlayerInfo']){
  assert.match(friendly(reply(type,'Score','1250')),/Score: 1250/);
  assert.match(friendly(reply(type,'Ping','12')),/Ping: 12/);
  assert.doesNotMatch(friendly(reply(type,'Ping','12')),/ms/);
 }
});
test('ping explains saturation and leaves invalid or ambiguous values alone',()=>{
 assert.match(friendly(reply('KFPlayerReplicationInfo','Ping','255')),/approximately 1020 ms or more \(raw: 255; capped\)/);
 assert.match(friendly(reply('KFPlayerReplicationInfo','Ping','0')),/approximately 0 ms \(raw: 0\)/);
 for(const raw of ['256','-1','1.5','not available'])assert.ok(friendly(reply('KFPlayerReplicationInfo','Ping',raw)).includes('Ping: '+raw+' [object:'));
 assert.equal(friendly('> WebAdmin: 12'),'> WebAdmin: 12');
});
test('game length names include custom and unknown values without changing the raw enum',()=>{
 for(const [raw,name]of [[0,'Short'],[1,'Normal'],[2,'Long'],[3,'Custom'],[9,'Unknown']])assert.ok(friendly(reply('KFGameType','KFGameLength',raw)).includes('Game length: '+name+' ('+raw+')'));
 assert.match(friendly(reply('CustomGame','KFGameLength','2')),/KF Game Length: 2/);
});

test('boolean and enum-like text is never translated merely because of its spelling',()=>{
 for(const raw of ['True','False','ET_None',"Class'KFMod.KFMonstersXmas'",'constructor','__proto__']){
  assert.ok(friendly(reply('KFGameReplicationInfo','ServerName',raw)).includes('Server name: '+raw+' [object:'));
  assert.ok(friendly(reply('CustomGame','SpecialEventType',raw)).includes('Special Event Type: '+raw+' [object:'));
 }
 assert.match(friendly(reply('OtherMod.KFGameType','bTradingDoorsOpen','True')),/Trading Doors Open: True/);
 assert.match(friendly(reply('KFGameType','UnknownBoolean','True')),/Unknown Boolean: True/);
 assert.match(friendly(reply('KFGameReplicationInfo','MaxMonstersOn','True')),/Zed counter visible: Yes/);
 assert.match(friendly(reply('KFGameType','bWaveInProgress','false')),/Wave in progress: No/);
 assert.match(friendly(reply('KFGameType','bWaveInProgress','0')),/Wave in progress: 0/);
});

test('time units distinguish configured limits, countdowns and clock timestamps',()=>{
 for(const [type,field,raw,expected]of [
  ['KFGameType','TimeLimit','20','20 minutes'],
  ['GameReplicationInfo','RemainingTime','60','60 seconds'],
  ['KFGameReplicationInfo','RemainingMinute','120','Clock resync buffer: 120 seconds'],
  ['KFGameType','SpawnProtectionTime','3.000000','3.000000 seconds'],
  ['KFGameType','MaxIdleTime','0','0 seconds'],
  ['KFGameType','TimeBetweenWavesHell','60','Wave interval (Hell on Earth preset): 60 seconds'],
  ['KFGameReplicationInfo','LobbyTimeout','-1','Countdown inactive (-1)'],
  ['LevelInfo','PauseDelay','45','Pause start (level clock): 45 seconds on game clock'],
  ['KFGameType','LastZedTimeEvent','900','Last Zed Time event (level clock): 900 seconds on game clock'],
  ['KFPlayerReplicationInfo','StartTime','200','Player start (game clock): 200 seconds on game clock']
 ])assert.ok(friendly(reply(type,field,raw)).includes(expected),field);
 for(const raw of ['NaN','Infinity','1 second','<script>',''])assert.ok(friendly(reply('KFGameType','TimeLimit',raw)).includes('Configured time limit: '+raw+' [object:'));
 assert.match(friendly(reply('CustomGame','TimeLimit','20')),/Time Limit: 20 \[object:/);
});

test('percent thresholds are not confused with speed and damage multipliers',()=>{
 const {value}=require('../../src/console-format.js');
 assert.equal(value('MidGameVotePercent','51','xVotingHandler'),'51%');
 assert.equal(value('KickPercent','0','xVoting.xVotingHandler'),'0%');
 assert.equal(value('FriendlyFireScale','0.250000','KFGameType'),'0.250000x (25%)');
 assert.equal(value('ZedTimeSlomoScale','0.2','KFGameType'),'0.2x (20%)');
 assert.equal(value('GameSpeed','1.0','KFGameType'),'1.0x');
 assert.equal(value('TimeDilation','1.1','Engine.LevelInfo'),'1.1x');
 assert.equal(value('FriendlyFireScale','True','KFGameType'),'True');
 assert.equal(value('MidGameVotePercent','50','CustomVote'),'50');
});

test('match results and network role preserve unknown enums and raw values',()=>{
 const {value}=require('../../src/console-format.js');
 for(const [raw,name]of [['0','No result set'],['1','Loss'],['2','Win'],['9','Unknown']])assert.equal(value('EndGameType',raw,'KFGameReplicationInfo'),name+' ('+raw+')');
 for(const [raw,name]of [['0','Standalone'],['1','Dedicated server'],['2','Listen server'],['3','Client'],['NM_DedicatedServer','Dedicated server'],['9','Unknown']])assert.equal(value('NetMode',raw,'Engine.LevelInfo'),name+' ('+raw+')');
 assert.equal(value('NetMode','NM_Unknown','LevelInfo'),'NM_Unknown');
 assert.equal(value('NetMode','1.5','LevelInfo'),'1.5');
 assert.equal(value('NetMode','1','OtherMod.LevelInfo'),'1');
 assert.equal(value('Pauser','None','LevelInfo'),'No pause owner (None)');
 assert.equal(value('Pauser',"KFPlayerReplicationInfo'KF-Farm.Player0'",'LevelInfo'),"KFPlayerReplicationInfo'KF-Farm.Player0'");
});

test('sampled player state and WebAdmin buffer fields have bounded meanings',()=>{
 for(const [type,field,raw,expected]of [
  ['KFPlayerReplicationInfo','PlayerHealth','0','Health (sampled): 0'],
  ['KFPlayerReplicationInfo','ClientVeteranSkillLevel','6','Selected perk level: 6'],
  ['KFPlayerReplicationInfo','ThreeSecondScore','50','Recent reward accumulator (3 seconds): 50'],
  ['UTServerAdminSpectator','ReceivedMsgMax','64','Message buffer capacity: 64'],
  ['UTServerAdminSpectator','NextMsg','0','Next message slot: 0'],
  ['KFSteamStatsAndAchievements','bUsedCheats','False','Cheats-used flag (stats actor): No'],
  ['GameInfo','bVACSecured','True','Configured VAC security: Yes']
 ])assert.ok(friendly(reply(type,field,raw)).includes(expected),field);
});

test('qualified defaults and joined records retain units without acquiring live claims',()=>{
 const output=friendly('> WebAdmin: 0) Class xVoting.xVotingHandler.KickPercent = 511) xVotingHandler KF-Farm.Voting.KickPercent = 60');
 assert.match(output,/Kick-vote threshold: 51% \[class default: xVoting.xVotingHandler\]/);
 assert.match(output,/Kick-vote threshold: 60% \[object: KF-Farm.Voting\]/);
 assert.equal(friendly('> WebAdmin: 51'),'> WebAdmin: 51');
});
test('HUD counter is distinguished from game state and unknown object fields',()=>{
 assert.match(friendly(reply('KFGameReplicationInfo','MaxMonsters','24')),/Zeds remaining \(HUD\): 24/);
 assert.match(friendly(reply('KFGameType','MaxMonsters','24')),/Max monsters \(game state\): 24/);
 assert.match(friendly(reply('CustomGame','MaxMonsters','24')),/Max Monsters: 24/);
});
test('mixed class defaults and live responses keep their own class meaning',()=>{
 const output=friendly('> WebAdmin: 0) Class Engine.PlayerReplicationInfo.Score = 01) KFPlayerReplicationInfo KF-Farm.Player0.Score = 12502) OtherPlayer KF-Farm.Player1.Score = 50');
 assert.match(output,/Score: 0 \[class default: Engine.PlayerReplicationInfo\]/);
 assert.match(output,/Cash: 1250 \[object: KF-Farm.Player0\]/);
 assert.match(output,/Score: 50 \[object: KF-Farm.Player1\]/);
 assert.match(friendly('> WebAdmin: 0) Class KFMod.KFGameType.KFGameLength = 2'),/Long \(2\) \[class default:/);
});

test('remaining reviewed flags, clocks and raw diagnostics keep their specific meanings',()=>{
 for(const [type,field,raw,expected]of [
  ['BroadcastHandler','bMuteSpectators','True','Mute spectator chat: Yes'],
  ['AccessControl','bBanByID','False','Ban by key identity: No'],
  ['KFGameType','bNoLateJoiners','True','Late joins blocked: Yes'],
  ['KFGameType','Time','180','Warning-timer deadline: 180 seconds on game clock'],
  ['KFGameType','WaveTimeElapsed','240','Spawn pacing clock: 240 seconds'],
  ['KFGameType','AdjustedDifficulty','5','Adjusted bot skill: 5'],
  ['LevelInfo','KarmaTimeScale','0.5','Physics time scale: 0.5x'],
  ['LevelInfo','KarmaGravScale','1.0','Karma gravity-scale field: 1.0'],
  ['LevelInfo','KillZ','-10000','Fall-death height: -10000'],
  ['PlayerReplicationInfo','PacketLoss','12','Stored packet-loss byte: 12'],
  ['PlayerReplicationInfo','VoiceMemberMask','5','Private voice-room members: 5'],
  ['KFGameType','ResetCountDown','10','Inherited reset counter: 10']
 ])assert.ok(friendly(reply(type,field,raw)).includes(expected+' [object:'),field);
 assert.match(friendly(reply('CustomMod.BroadcastHandler','bMuteSpectators','True')),/Mute Spectators: True/);
 assert.match(friendly(reply('BroadcastHandler','bMuteSpectators','1')),/Mute spectator chat: 1/);
 for(const text of ['> WebAdmin: 60.000000','> WebAdmin: Saved','> WebAdmin: Actor properties:\n    bMuteSpectators=True','> Player: True'])assert.equal(friendly(text),text);
});
