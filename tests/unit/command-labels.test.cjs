const {test}=require('node:test'),assert=require('node:assert/strict');
const {describe,outputPolicy}=require('../../src/command-labels.js');
const {categories}=require('../../src/command-evidence.js');
test('every curated command has a compact label without syntax or research prose',()=>{
 for(const category of Object.values(categories))for(const [command]of category.commands){
  const {label,summary}=describe(command);assert.ok(label.length<100,command);assert.ok(summary.length<200,command);
  assert.doesNotMatch(label,/<|getall|KFMod\.|XWebAdmin\.|GETALL|SET /);
 }
});

test('the entire offered vocabulary has specific descriptions and a recorded output decision',()=>{
 const {audit,report}=require('../../tools/command-presentation.cjs');
 const rows=audit();assert.equal(rows.length,461);assert.equal(new Set(rows.map(r=>r.command)).size,461);
 assert.equal(rows.filter(r=>r.category==='compatible').length,202);assert.equal(rows.filter(r=>r.category==='experimental').length,259);
 assert.equal(require('node:fs').readFileSync(require('node:path').join(__dirname,'../../docs/COMMAND-PRESENTATION.md'),'utf8'),report());
 assert.throws(()=>describe('getall Unreviewed.Game ArbitraryFlag'),/Missing property explanation/);
 assert.throws(()=>describe('set KFMod.KFGameType NumPlayers 0'),/Missing setter explanation/);
});

test('every setter explains its target and retains the process restriction',()=>{
 const setters=categories.experimental.commands.filter(([c])=>c.startsWith('set '));assert.equal(setters.length,25);
 for(const [command]of setters){const {summary}=describe(command);assert.match(summary,/Raw SET can restrict progression until server restart/);assert.doesNotMatch(summary,/^Change this setting/);}
 assert.match(describe('set KFMod.KFGameType MaxIdleTime <value>').summary,/seconds.*below 30/);
 assert.match(describe('set KFMod.KFGameType bAdminCanPause <value>').summary,/WebAdmin PAUSE bypasses/);
 assert.match(describe('set xVoting.xVotingHandler VoteTimeLimit <value>').summary,/active voting timer need not restart/);
 assert.match(describe('set KFMod.KFGameType SpecialEventType ET_None').summary,/next map/);
});

test('inherited and internal fields explain their bounds instead of inventing active KF behavior',()=>{
 for(const [command,pattern]of [
  ['getall KFMod.KFGameType WaveTimeElapsed',/carries across later waves/],
  ['getall KFMod.KFGameType Time',/WarningTimer.*90/],
  ['getall KFMod.KFGameType AdjustedDifficulty',/Do not map it to KF difficulty/],
  ['getall KFMod.KFGameType bPreloadAllSkins',/obsolete/],
  ['getall KFMod.KFGameType ResetCountDown',/units are not established/],
  ['getall Engine.LevelInfo KarmaGravScale',/comment describes friction/],
  ['getall Engine.PlayerReplicationInfo VoiceMemberMask',/corresponding voice-ID roster/]
 ])assert.match(describe(command).summary,pattern,command);
});

test('raw output exceptions are explicit for scalars, codes, masks, artifacts and log-only commands',()=>{
 assert.match(outputPolicy('getall Engine.PlayerReplicationInfo PacketLoss').reason,/units and update cadence are not established/);
 assert.equal(outputPolicy('getall Engine.LevelInfo DayOfWeek').mode,'labeled-raw');
 assert.equal(outputPolicy('get KFMod.KFGameType MaxPlayers').mode,'scalar');
 assert.equal(outputPolicy('getall KFMod.KFGameType bNoLateJoiners').mode,'translated');
 assert.match(outputPolicy('getmaxtickrate').reason,/no command identity/);
 assert.match(outputPolicy('OBJ DUMP <object>').reason,/Arbitrary object dumps/);
 assert.equal(outputPolicy('PROFILESCRIPT STOP').mode,'artifact');
 assert.equal(outputPolicy('DUMPNATIVES').mode,'log');
 assert.match(outputPolicy('EXIT').reason,/without a reply/);
});

test('command summaries explain units, snapshots and policy limits in plain terms',()=>{
 for(const [command,pattern]of [
  ['getall KFMod.KFGameType TimeLimit',/minutes.*remaining/],
  ['getall KFMod.KFGameType SpawnProtectionTime',/after a player spawns/],
  ['getall KFMod.KFGameType TimeBetweenWavesHell',/preset.*current trader/],
  ['getall KFMod.KFPlayerReplicationInfo PlayerHealth',/Zero.*no pawn/],
  ['getall KFMod.KFPlayerReplicationInfo ThreeSecondScore',/every three seconds/],
  ['getall KFMod.KFGameReplicationInfo EndGameType',/0 no result set, 1 loss, 2 win/],
  ['getall Engine.LevelInfo PauseDelay',/time at which.*not a duration/],
  ['getall Engine.LevelInfo Pauser',/does not prove/],
  ['get xVoting.xVotingHandler MidGameVotePercent',/percentage.*more than two players.*Class defaults/],
  ['getall XWebAdmin.UTServerAdminSpectator NextMsg',/ring buffer.*not a cumulative/],
  ['getall ROEngine.KFSteamStatsAndAchievements bUsedCheats',/No does not establish overall eligibility/],
  ['get Engine.GameInfo bVACSecured',/does not verify.*Class defaults/]
 ])assert.match(describe(command).summary,pattern,command);
});
test('labels distinguish defaults, active objects and seasonal setter values',()=>{
 const get='KFMod.KFGameType MaxPlayers';
 assert.notEqual(describe('get '+get).label,describe('getall '+get).label);
 assert.notEqual(describe('set KFMod.KFGameType SpecialEventType ET_None').label,describe('set KFMod.KFGameType SpecialEventType ET_TwistedChristmas').label);
 assert.match(describe('KillZeds').summary,/cheat-affected/);
 assert.match(describe('EXIT').summary,/Stops the game and WebAdmin/);
 assert.match(describe('getall KFMod.KFPlayerReplicationInfo Score').label,/Cash/);
});

test('list descriptions distinguish counters, sampled ping and game length',()=>{
 assert.match(describe('getall KFMod.KFGameType KFGameLength').summary,/3 custom/);
 assert.match(describe('getall KFMod.KFPlayerReplicationInfo Ping').summary,/approximate.*latency/);
 assert.match(describe('getall Engine.PlayerReplicationInfo Score').summary,/check the returned class/);
 assert.match(describe('getall KFMod.KFGameType MaxMonsters').label,/game state/);
 assert.match(describe('getall KFMod.KFGameReplicationInfo MaxMonsters').label,/Remaining zeds/);
});
