/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  // Presentation facts only. No command routing, eligibility decisions or source bodies.
  // Exact known classes: a custom class with a familiar property is not evidence of its meaning.
  const classes=new Map();
  const words=value=>value.replace(/^b(?=[A-Z])/,'').replace(/([A-Z]+)([A-Z][a-z])/g,'$1 $2').replace(/([a-z0-9])([A-Z])/g,'$1 $2');
  function add(types,property,label,kind='raw',summary=''){
    for(const type of types.split(' ')){
      if(!classes.has(type.toLowerCase()))classes.set(type.toLowerCase(),new Map());
      classes.get(type.toLowerCase()).set(property.toLowerCase(),{label,kind,summary});
    }
  }
  function flags(types,fields){for(const field of fields.split(' '))add(types,field,words(field),'boolean');}
  const game='KFMod.KFGameType',match='KFMod.KFGameReplicationInfo',matches=match+' Engine.GameReplicationInfo';
  const player='KFMod.KFPlayerReplicationInfo',players=player+' Engine.PlayerReplicationInfo',level='Engine.LevelInfo',vote='xVoting.xVotingHandler',web='XWebAdmin.UTServerAdminSpectator';
  flags(game,'bTradingDoorsOpen bAdminCanPause bNoLateJoiners bCustomGameLength bDisableZedSpawning bNoBots bUseEndGameBoss bRespawnOnBoss bEnemyHealthBars bWaveBossInProgress bZEDTimeActive bSpeedingBackUp bUsingObjectiveMode bWaveInProgress bGameEnded bDelayedStart bWaitingToStartMatch bVACSecured');
  flags(matches,'bTeamGame bStopCountDown bMatchHasBegun bNoTeamSkins bForceTeamSkins bForceNoPlayerLights bAllowPlayerLights bFastWeaponSwitching bNoTeamChanges bPlayerMustReady');
  flags(match,'bWaveInProgress MaxMonstersOn bNoBots bEnemyHealthBars bHUDShowCash bObjectiveAchievementFailed');
  flags(players,'bAdmin bSilentAdmin bIsSpectator bOnlySpectator bWaitingPlayer bReadyToPlay bOutOfLives bBot');
  flags(level,'bBegunPlay bPlayersOnly bLevelChange');
  flags(vote,'bMapVote bKickVote bScoreMode bAccumulationMode bEliminationMode bAutoOpen');
  flags(web,'bClientMessages bTeamMessages bIsPlayer');

  // Labels and descriptions are shared by the picker and the optional output formatter.
  for(const [field,label,kind,summary]of [
    ['GameDifficulty','Difficulty','difficulty','Read difficulty: 1 Beginner, 2 Normal, 4 Hard, 5 Suicidal, 7 Hell on Earth.'],
    ['KFGameLength','Game length','length','Read game length: 0 short, 1 normal, 2 long, 3 custom.'],
    ['SpecialEventType','Next-map zed appearance','event','Read the seasonal setting. The active monster collection can differ until map travel.'],
    ['MonsterCollection','Active monster collection','collection','Read the collection loaded for zed appearances on this map.'],
    ['MaxMonsters','Max monsters (game state)','raw','Read the active simultaneous-monster cap used for spawning, separate from the remaining-zed HUD counter.'],
    ['NumMonsters','Monster count (game state)','raw','Read the game object count. For the HUD countdown use the match replication object MaxMonsters.'],
    ['ZombiesKilled','Zeds killed this wave','raw','Read zeds killed this wave. Resets when the next wave is prepared.'],
    ['WaveNum','Wave index (zero-based)','raw','Read the game wave index, starting at zero.'],
    ['InitialWave','Initial wave index','raw','Read the starting wave index, not a count of completed waves.'],
    ['FinalWave','Final wave index','raw','Read the final wave index.'],
    ['WaveCountDown','Wave countdown','seconds','Read the game wave countdown in seconds.'],
    ['TimeBetweenWaves','Time between waves','seconds','Read the selected between-wave interval; the current trader countdown is a separate value.'],
    ['LobbyTimeOut','Lobby ready countdown','seconds','Read the game lobby countdown in seconds; the live value counts down as players ready up.'],
    ['SpawnProtectionTime','Spawn protection duration','seconds','Read the damage-protection window after a player spawns.'],
    ['MaxIdleTime','Idle timeout','seconds','Read the configured idle timeout in seconds. This is not a player idle-time measurement.'],
    ['MinPlayers','Minimum players (bot-fill target)','raw','Read the target population for bot fill. Humans are not required to fill these slots before play starts.'],
    ['bNoBots','Friendly bots disabled','boolean','Read the friendly-bot restriction, not the zed population.'],
    ['bTradingDoorsOpen','Trader doors open','boolean','Check whether trader doors are open.'],
    ['bWaveInProgress','Wave in progress','boolean','Check whether a wave is running.'],
    ['bAdminCanPause','Admin pause setting','boolean','Read the config flag. Stock WebAdmin PAUSE bypasses this setting.'],
    ['bCustomGameLength','Custom game length','boolean','Read the custom-length flag. This alone cannot establish progression eligibility.'],
    ['GameSpeed','Game speed scale','multiplier','Read the game-speed setting. Effective level time dilation also includes slow motion.'],
    ['FriendlyFireScale','Friendly fire damage scale','ratio','Read the friendly-fire damage multiplier: 0 disables scaled damage, 1 is full damage.'],
    ['TeammateBoost','Teammate momentum scale','multiplier','Read the teammate momentum multiplier, separate from friendly-fire damage.'],
    ['bZEDTimeActive','Zed Time active','boolean','Check whether a Zed Time event is active.'],
    ['CurrentZEDTimeDuration','Zed Time remaining','seconds','Read time remaining in the current Zed Time event.'],
    ['ZEDTimeDuration','Zed Time duration','seconds','Read the configured Zed Time event duration.'],
    ['ZedTimeSlomoScale','Zed Time speed scale','ratio','Read the fraction of normal speed used by Zed Time. This is not a frame-rate cap.'],
    ['LastZedTimeEvent','Last Zed Time event (level clock)','timestamp','Read when the last Zed Time event occurred on the level clock, not seconds since the event.'],
    ['ZedTimeExtensionsUsed','Zed Time extensions used','raw','Read extensions already used in the current Zed Time event.']
  ])add(game,field,label,kind,summary);

  for(const [field,label]of [['StartingCash','Starting cash'],['MinRespawnCash','Minimum respawn cash']]){
    add(game,field,label,'raw','Read the selected cash amount for this game. Difficulty presets are separate inputs.');
    for(const [suffix,difficulty]of [['Beginner','Beginner'],['Normal','Normal'],['Hard','Hard'],['Suicidal','Suicidal'],['Hell','Hell on Earth']])add(game,field+suffix,label+' ('+difficulty+' preset)','raw','Read the '+difficulty+' preset; it may differ from the value selected for the running game.');
  }
  for(const [suffix,difficulty]of [['Beginner','Beginner'],['Normal','Normal'],['Hard','Hard'],['Suicidal','Suicidal'],['Hell','Hell on Earth']])add(game,'TimeBetweenWaves'+suffix,'Wave interval ('+difficulty+' preset)','seconds','Read the '+difficulty+' interval preset, not the current trader countdown.');
  add(game+' Engine.GameInfo','bVACSecured','Configured VAC security','boolean','Read the configured VAC flag. It does not verify a live Steam connection or progression eligibility.');
  add('ROEngine.KFSteamStatsAndAchievements','bUsedCheats','Cheats-used flag (stats actor)','boolean','Read this stats actor flag. No does not establish overall eligibility; other restrictions can still apply.');

  for(const [field,label,kind,summary]of [
    ['GameDiff','Difficulty','difficulty','Read the difficulty sent to clients: 1 Beginner, 2 Normal, 4 Hard, 5 Suicidal, 7 Hell on Earth.'],
    ['MaxMonsters','Zeds remaining (HUD)','raw','Read the remaining-zed counter used by the match HUD.'],
    ['MaxMonstersOn','Zed counter visible','boolean','Read whether the HUD zed counter is enabled; this is a switch, not a count.'],
    ['TimeToNextWave','Trader countdown','seconds','Read the remaining countdown to the next wave.'],
    ['LobbyTimeout','Lobby countdown','lobby','Read the lobby countdown sent to clients. Minus one means the countdown is inactive.'],
    ['WaveNumber','Wave index (zero-based)','raw','Read the wave index sent to clients, starting at zero.'],
    ['FinalWave','Final wave index','raw','Read the final wave index sent to clients.'],
    ['EndGameType','Match result','result','Read the result: 0 no result set, 1 loss, 2 win. Zero alone does not prove a match is in progress.'],
    ['bObjectiveAchievementFailed','Objective achievement failed','boolean','Read the objective-specific failure flag, separate from global cheat restrictions.']
  ])add(match,field,label,kind,summary);
  for(const [field,label]of [['ElapsedTime','Elapsed game time'],['RemainingTime','Remaining match time']])add(matches,field,label,'seconds','Read the replicated game clock in seconds, not host uptime.');
  add(matches,'RemainingMinute','Clock resync buffer','seconds','Read the seconds buffer used to resynchronize the remaining clock. The field name does not mean minutes.');
  add(game+' '+matches,'TimeLimit','Configured time limit','minutes','Read the configured limit in minutes, not the remaining clock. KF wave rules may end the match independently.');

  for(const [field,label,kind,summary]of [
    ['Score','Cash','raw','Read player cash balances, not kill counts.'],
    ['Ping','Ping','ping','Read sampled ping: raw milliseconds divided by four, capped at 255. Multiply by four for approximate latency.'],
    ['PlayerHealth','Health (sampled)','raw','Read the latest sampled pawn health. Zero also occurs when the player has no pawn.'],
    ['ClientVeteranSkillLevel','Selected perk level','raw','Read the selected perk level on this player object, not persistent account progression history.'],
    ['ThreeSecondScore','Recent reward accumulator (3 seconds)','raw','Read the reward accumulator cleared every three seconds, not cash balance or total match score.'],
    ['KillAssists','Kill assists','raw','Read the player kill-assist count.']
  ])add(player,field,label,kind,summary);
  add(players,'StartTime','Player start (game clock)','timestamp','Read the player start timestamp on the game clock, not a wall-clock login time.');
  for(const [field,label]of [['bReadyToPlay','Ready to play'],['bWaitingPlayer','Waiting player'],['bOutOfLives','Out of lives'],['bIsSpectator','Spectator'],['bOnlySpectator','Spectator only'],['bSilentAdmin','Silent admin'],['bBot','Bot']])add(players,field,label,'boolean');

  for(const [field,label,kind,summary]of [
    ['VoteTimeLimit','Voting duration','seconds','Read how long voting runs, in seconds.'],
    ['ScoreBoardDelay','Scoreboard delay before voting','seconds','Read the end-game scoreboard delay before the voting interface opens.'],
    ['MidGameVotePercent','Mid-game vote participation','percent','Read the participation percentage that starts a mid-game vote. Stock logic also requires more than two players.'],
    ['KickPercent','Kick-vote threshold','percent','Read the percentage of players needed to vote a player out.'],
    ['MinMapCount','Minimum eligible map count','raw','Read the eligible-map threshold below which recently played maps are allowed back into voting.'],
    ['RepeatLimit','Recent maps excluded','raw','Read how many recent maps voting excludes. Map-count rules can relax this restriction.'],
    ['bScoreMode','Score-weighted voting','boolean','Read whether votes are weighted by score.'],
    ['bAccumulationMode','Carry-over votes','boolean','Read whether unused vote weight carries over between votes.'],
    ['bMapVote','Map voting','boolean','Read the map-voting switch. If voting is disabled, no live voting handler may exist.'],
    ['bKickVote','Kick voting','boolean','Read the kick-voting switch.']
  ])add(vote,field,label,kind,summary);
  for(const [field,label,kind,summary]of [
    ['TimeSeconds','Level clock','timestamp','Read simulation seconds since this level began, not wall-clock uptime.'],
    ['TimeDilation','Effective time scale','multiplier','Read the level simulation speed scale, including slow motion.'],
    ['PauseDelay','Pause start (level clock)','timestamp','Read the level-clock time at which pausing starts, not a duration.'],
    ['Pauser','Pause owner','pauser','Read the pause-owner reference. None means no owner; a reference alone does not prove the pause delay has elapsed.'],
    ['NetMode','Network mode','network','Read the engine network role. A dedicated server reports NM_DedicatedServer.'],
    ['bPlayersOnly','Players-only simulation','boolean','Read the players-only simulation switch; this is not a player admission policy.']
  ])add(level,field,label,kind,summary);
  for(const [field,label,summary]of [
    ['NextMsg','Next message slot','Read the next slot in the WebAdmin ring buffer, not a cumulative message count.'],
    ['LastMsg','Last message slot','Read the WebAdmin ring-buffer position, not a historical message total.'],
    ['ReceivedMsgMax','Message buffer capacity','Read the WebAdmin ring-buffer capacity. Older messages are overwritten.']
  ])add(web,field,label,'raw',summary);
  add(web,'bIsPlayer','WebAdmin helper is player','boolean','Read the messaging helper identity, not a human-player count. Stock WebAdmin clears this flag.');
  add(web,'bClientMessages','Accept client messages','boolean','Read whether the WebAdmin helper accepts client messages into its shared console buffer.');
  add(web,'bTeamMessages','Accept team messages','boolean','Read whether the WebAdmin helper accepts team messages into its shared console buffer.');
  add('IpDrv.TcpNetDriver','NetServerMaxTickRate','Configured Internet tick cap','tick','Read the configured Internet tick cap, not the currently achieved tick rate.');
  add('IpDrv.TcpNetDriver','LanServerMaxTickRate','Configured LAN tick cap','tick','Read the configured LAN tick cap, not the currently achieved tick rate.');
  const details=typeof module!=='undefined'&&module.exports?require('./console-property-details.js'):window.ModernAdmin.consolePropertyDetails;
  for(const [types,rows]of Object.entries(details))for(const row of rows)add(types,...row);
  // Short names in GETALL identify stock classes. Qualified custom classes never use these aliases.
  const aliases=new Map([...classes.keys()].map(name=>[name.split('.').at(-1),name]));
  function find(type,property){const key=String(type||'').toLowerCase();return classes.get(key.includes('.')?key:aliases.get(key))?.get(property.toLowerCase());}
  const api={find,words};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.ModernAdmin.consoleProperties=api;
})();
