/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  // Factual, sanitized observations. No private configs, captures or implementation bodies.
  const settings=[
    ['KFMod.KFGameType','MaxPlayers','Player capacity','1-6; travel/startup URL options can override the configured default.','Engine/Classes/GameInfo.uc'],
    ['KFMod.KFGameType','MaxSpectators','Spectator capacity','Nonnegative integer; admission behavior was not exercised with clients.','Engine/Classes/GameInfo.uc'],
    ['KFMod.KFGameType','MaxIdleTime','Idle-player timeout in seconds','Positive values below 30 are raised to 30 during initialization; idle kicks were not trialed.','Engine/Classes/GameInfo.uc'],
    ['KFMod.KFGameType','LobbyTimeOut','Lobby countdown setting','0-120 seconds in stock settings. The live field is also the countdown; readiness/player-count conditions apply.','KFMod/Classes/KFGameType.uc'],
    ['KFMod.KFGameType','bAdminCanPause','Permission for player-admin pause','True/False. Stock WebAdmin PAUSE directly changes Level.Pauser and bypasses this player-admin gate.','Engine/Classes/GameInfo.uc'],
    ['KFMod.KFGameType','bNoLateJoiners','Reject joins after the match begins','True/False; client admission was not tested.','KFMod/Classes/KFGameType.uc'],
    ['Engine.GameReplicationInfo','ServerName','Advertised server name','Text. Also checked against the independent A2S server-info response.','Engine/Classes/GameReplicationInfo.uc'],
    ['Engine.GameReplicationInfo','ShortName','Short server name','Text; display depends on the consuming client/UI.','Engine/Classes/GameReplicationInfo.uc'],
    ['Engine.BroadcastHandler','bMuteSpectators','Mute spectator broadcasts','True/False; implementation has administrator exemptions. No populated chat trial.','Engine/Classes/BroadcastHandler.uc'],
    ['Engine.BroadcastHandler','bPartitionSpectators','Restrict spectator chat recipients','True/False; match-end and administrator exceptions apply. No populated chat trial.','Engine/Classes/BroadcastHandler.uc'],
    ...[
      ['bKickVote','Enable player kick voting','True/False; no player was kicked.'],
      ['bMapVote','Enable player map voting','True/False; initialization and player replication setup matter. Prefer next-map application.'],
      ['VoteTimeLimit','Voting duration in seconds','10-300 in stock settings; an already-running timer need not reset.'],
      ['ScoreBoardDelay','Delay before the end-game voting interface','0-60 seconds in stock settings.'],
      ['bAutoOpen','Open map voting automatically after a game','True/False; requires map voting.'],
      ['MidGameVotePercent','Participation threshold for mid-game voting','1-100 percent; implementation also requires more than two players.'],
      ['bScoreMode','Weight map votes by player score','True/False; no populated election was trialed.'],
      ['bAccumulationMode','Carry losing votes into later games','True/False; no multi-match election was trialed.'],
      ['MinMapCount','Minimum available maps before resetting exclusions','1-9999 in stock settings; interacts with elimination/repeat rules.'],
      ['RepeatLimit','Recently played maps excluded from voting','0-9999 in stock settings; initialization can reset this when too few maps remain.'],
      ['KickPercent','Vote percentage needed to kick a player','1-100 percent; no player was kicked.']
    ].map(([p,d,limits])=>['xVoting.xVotingHandler',p,d,limits,'xVoting/Classes/xVotingHandler.uc'])
  ];
  const api={settings};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.ModernAdmin.commandValidation=api;
})();
