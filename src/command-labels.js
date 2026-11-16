/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  const semantics=typeof module!=='undefined'&&module.exports?require('./console-properties.js'):window.ModernAdmin.consoleProperties;
  const named={
    getmaxtickrate:['Tick rate limit','Show the server tick rate cap.'],
    getcurrenttickrate:['Current tick rate','Show the current server tick rate.'],
    'say <message>':['Send chat message','Send a message to everyone. Replace <message> before sending.'],
    'adminsay <message>':['Send screen announcement','Show a timed announcement. Replace <message> before sending.'],
    pause:['Pause / resume game','Toggle pause for the current match.'],
    namecount:['Engine name count','Show allocated engine names, not connected players, actors or memory bytes.'],
    'crackurl <url>':['Inspect a map URL','Show how the engine parses a URL without loading it.'],
    killzeds:['Kill remaining zeds','Kills current zeds and marks current player stats as cheat-affected.'],
    'addbots <count>':['Add bots','Adds bots and marks current player stats as cheat-affected, even with a count of zero.'],
    'addnamedbot <name>':['Add a named bot','Adds a bot by name and marks current player stats as cheat-affected.'],
    'killbots <count>':['Remove bots','Zero removes all bots. Also changes the minimum-player setting.'],
    sockets:['Network connections','List connections and channels. Results may include player IP addresses.'],
    'obj list class=kfgametype':['Game objects','List game-type objects and their allocations. Class defaults can appear alongside live objects; this is not total process RAM.'],
    'obj hash':['Object hash table','Show engine object-hash bucket diagnostics. These are not package whitelist hashes. Output can be large.'],
    'demorec <name>':['Start demo recording','Record a demo on the server. Requires a recording driver and free disk space.'],
    stopdemo:['Stop demo recording','Stop the active demo driver.'],
    'servertravel <map>':['Change map','Travel to another map with the connected players.'],
    'profilescript start':['Start script profiling','Begin collecting script timings. Adds overhead.'],
    'profilescript stop':['Save script profile','Stop profiling and write a .uprof file on the server.'],
    'profilescript reset':['Clear script profile','Clear collected profiling data. Does not reset the match.'],
    'suppress <category> save':['Suppress log category','Hide a log category and save the new suppression setting.'],
    'unsuppress <category>':['Restore log category','Show a suppressed category again until restart.'],
    flush:['Clear engine caches','May briefly stall the server.'],
    'obj garbage':['Collect unused objects','Run garbage collection. May briefly stall the server.'],
    dumpcache:['Cache usage','Show used, free and locked engine cache blocks, not host free RAM. The shared WebAdmin buffer can truncate the list.'],
    texstats:['Texture memory','Show texture allocations in server memory, not GPU usage.'],
    'map <map>':['Load map directly','Disrupts the match. Use Change map for normal player-preserving travel.'],
    'open <map>':['Load map with current options','Loads a local map using relative URL options. Disrupts the match.'],
    exit:['Shut down server','Stops the game and WebAdmin. You will need SSH or service controls to start it again.'],
    'savegame <slot>':['Save level snapshot','Writes a legacy level snapshot. Not a verified multiplayer backup.'],
    'obj refs class=<class> name=<object>':['Find object references','Find what keeps an object in memory. Output may be large.'],
    'obj refmap class=<class> name=<object> depth=2':['Inspect reference tree','Show an object reference tree, limited to two displayed levels.'],
    'obj dependencies package=<package>':['Inspect package dependencies','List dependencies of a loaded package.'],
    'obj dump <object>':['Inspect object properties','Dump object properties. May expose secrets or exceed the output buffer.'],
    'obj mark':['Mark current objects','Mark objects for a later allocation comparison.'],
    'obj markcheck':['Find new objects','Log objects created since the last mark. Read the server log for results.'],
    dumpnatives:['Log native functions','Write native dispatch details to the server log.'],
    'dumpzedsquads <length>':['Log zed squads','Use 0 for short, 1 for normal or 2 for long. Loads monster classes; results go to the server log.'],
    'poke <class> <object> <property> <value>':['Edit an object property','Change one live object. Effects depend on the target and its callbacks.']
  };
  const properties={NumPlayers:'Player count',MaxPlayers:'Player limit',MinPlayers:'Minimum players',NumSpectators:'Spectator count',MaxSpectators:'Spectator limit',NumBots:'Bot count',GameDifficulty:'Difficulty',GameDiff:'Difficulty',KFGameLength:'Game length',MonsterCollection:'Zed appearance',SpecialEventType:'Seasonal event',WaveNumber:'Current wave',FinalWave:'Final wave',MaxMonsters:'Remaining zeds',TimeToNextWave:'Next wave countdown',bWaveInProgress:'Wave in progress',ElapsedTime:'Match time',ZombiesKilled:'Zeds killed this wave',bTradingDoorsOpen:'Trader open',ServerName:'Server name',Kills:'Kills',Deaths:'Deaths',Score:'Cash',Ping:'Ping',bUsedCheats:'Cheat flag',bVACSecured:'VAC setting',bDisableZedSpawning:'Zed spawning disabled',bNoLateJoiners:'Late joins blocked',bAdminCanPause:'Admin pause setting',bMapVote:'Map voting',bKickVote:'Kick voting'};
  const scopes={KFGameType:'Game',KFGameReplicationInfo:'Match',GameReplicationInfo:'Match (base)',KFPlayerReplicationInfo:'Players',PlayerReplicationInfo:'Players (base)',LevelInfo:'Level',GameInfo:'Game (base)',ROLevelInfo:'Level (RO)',xVotingHandler:'Voting',BroadcastHandler:'Chat',KFSteamStatsAndAchievements:'Steam stats',UTServerAdminSpectator:'WebAdmin'};
  // Setter descriptions explain the target as well as the independent process-risk warning.
  const setters={
    'KFMod.KFGameType SpecialEventType':'Select zed appearances for the next map; the current monster collection need not change immediately.',
    'KFMod.KFGameType MaxPlayers':'Set the player-slot limit. Startup and travel URL options can override the saved default.',
    'KFMod.KFGameType MaxSpectators':'Set the separate spectator-slot limit using a nonnegative integer.',
    'KFMod.KFGameType MaxIdleTime':'Set idle timeout in seconds. Initialization raises positive values below 30 to 30.',
    'KFMod.KFGameType LobbyTimeOut':'Set the lobby ready countdown in seconds. The live field also serves as the countdown.',
    'KFMod.KFGameType bAdminCanPause':'Set player-admin pause permission (True/False). Stock WebAdmin PAUSE bypasses this gate.',
    'KFMod.KFGameType bNoLateJoiners':'Set whether to reject players joining after match start (True/False).',
    'Engine.GameReplicationInfo ServerName':'Set the advertised server name to the supplied text.',
    'Engine.GameReplicationInfo ShortName':'Set the short server-name text. Visibility depends on the client interface.',
    'Engine.BroadcastHandler bMuteSpectators':'Set spectator chat muting (True/False). Administrator exemptions still apply.',
    'Engine.BroadcastHandler bPartitionSpectators':'Set spectator-chat separation (True/False). Match-end and administrator exceptions apply.',
    'xVoting.xVotingHandler bKickVote':'Set player kick voting (True/False). A handler must exist for live voting to operate.',
    'xVoting.xVotingHandler bMapVote':'Set map voting (True/False). Handler initialization matters; apply on the next map.',
    'xVoting.xVotingHandler VoteTimeLimit':'Set voting duration in seconds. An active voting timer need not restart.',
    'xVoting.xVotingHandler ScoreBoardDelay':'Set the scoreboard delay in seconds before end-game voting opens.',
    'xVoting.xVotingHandler bAutoOpen':'Set automatic end-game voting display (True/False). Map voting must also be enabled.',
    'xVoting.xVotingHandler MidGameVotePercent':'Set the percentage needed to start mid-game voting. Stock logic also requires more than two players.',
    'xVoting.xVotingHandler bScoreMode':'Set score-weighted map voting (True/False).',
    'xVoting.xVotingHandler bAccumulationMode':'Set carry-over of losing vote weight into later games (True/False).',
    'xVoting.xVotingHandler MinMapCount':'Set the minimum eligible-map count before voting resets exclusions.',
    'xVoting.xVotingHandler RepeatLimit':'Set how many recent maps voting excludes. Too few available maps can reset this limit.',
    'xVoting.xVotingHandler KickPercent':'Set the player-vote percentage required for a kick, not a fraction from zero to one.'
  };
  const nativeOutput={
    getmaxtickrate:['scalar','Bare tick-rate replies have no command identity in the shared buffer; keep the number raw.'],
    getcurrenttickrate:['scalar','Bare sampled-rate replies cannot be attributed to this command in the shared buffer.'],
    namecount:['scalar','An unattributed integer cannot safely be labeled as allocated names rather than another command result.'],
    'say <message>':['text','Chat is user text; preserve wording and sender prefixes.'],
    'adminsay <message>':['text','Announcements are user text; do not reinterpret numbers or flags in the message.'],
    pause:['action','A reply or silence does not prove current pause state; read LevelInfo.Pauser and PauseDelay.'],
    'crackurl <url>':['structured','Preserve the engine URL fields and options verbatim; they can contain arbitrary text.'],
    killzeds:['action','Keep status/errors raw; execution effects and cheat flags cannot be inferred from a generic reply.'],
    'addbots <count>':['action','A generic reply does not establish bots added or progression state; preserve errors and verify population separately.'],
    'addnamedbot <name>':['action','Preserve roster lookup errors and replies; acceptance does not prove a named bot spawned.'],
    'killbots <count>':['action','Preserve status/errors; query bot population and minimum players to observe the result.'],
    sockets:['structured','Connection/channel records may be clipped and contain addresses; keep exact fields without guessing activity or ownership.'],
    'obj list class=kfgametype':['structured','Object names, sizes and totals have engine-defined columns; preserve rows and distinguish them from process memory.'],
    'obj hash':['structured','Hash-table bucket records are variable diagnostics, not package identifiers or whitelist results.'],
    'demorec <name>':['action','Preserve recording-driver and file errors; silence does not verify a usable demo file.'],
    stopdemo:['action','Preserve driver replies; no generic message proves a completed recording is replayable.'],
    'servertravel <map>':['action','Keep travel errors raw; a submitted request can disconnect WebAdmin before the next map loads.'],
    'profilescript start':['action','Keep profiler replies; collected timings are not a continuous WebAdmin metric.'],
    'profilescript stop':['artifact','The profile is a server-side .uprof artifact; keep any file-path/error text verbatim.'],
    'profilescript reset':['action','Keep profiler replies; resetting samples does not reset the game.'],
    'suppress <category> save':['action','Log-category replies are not proof of effective filtering in every output sink; preserve returned status.'],
    'unsuppress <category>':['action','Preserve log-category status; saved suppression can return after restart.'],
    flush:['action','Keep status/errors; the shared reply does not measure bytes freed or performance improvement.'],
    'obj garbage':['action','Keep collection diagnostics; do not infer reclaimed host RAM from an acknowledgement.'],
    dumpcache:['structured','Engine cache block tables can be truncated; preserve sizes and flags instead of inventing host-memory totals.'],
    texstats:['structured','Texture allocation rows describe engine memory, not a headless GPU; retain the original columns and units.'],
    'map <map>':['action','Direct loading can end the connection; a reply does not prove clients rejoined or loading completed.'],
    'open <map>':['action','Preserve URL/load errors; relative travel options cannot be reconstructed reliably from a generic acknowledgement.'],
    exit:['action','The process and WebAdmin can disappear without a reply; no synthetic success message is generated.'],
    'savegame <slot>':['artifact','Preserve file/save errors; a legacy snapshot is not a verified multiplayer backup.'],
    'obj refs class=<class> name=<object>':['structured','Reference chains need their exact object names and edges; shared-buffer clipping can remove context.'],
    'obj refmap class=<class> name=<object> depth=2':['structured','Preserve reference-tree indentation, depth and names; a partial tree is not a complete ownership graph.'],
    'obj dependencies package=<package>':['structured','Preserve package names and dependency rows; the list is not package eligibility certification.'],
    'obj dump <object>':['structured','Arbitrary object dumps lack the reviewed GETALL record format; preserve unknown fields and values.'],
    'obj mark':['action','The mark changes object bookkeeping; the reply is not a memory-use measurement.'],
    'obj markcheck':['log','New-object diagnostics go to the server log; WebAdmin cannot translate output it does not receive.'],
    dumpnatives:['log','Native dispatch details go to the server log, not a structured WebAdmin result.'],
    'dumpzedsquads <length>':['log','Squad details go to the server log; no complete browser report is promised.'],
    'poke <class> <object> <property> <value>':['action','The property and callback are arbitrary; preserve replies without asserting a safe or complete state change.']
  };
  function words(value){return value.replace(/^b(?=[A-Z])/,'').replace(/([A-Z]+)([A-Z][a-z])/g,'$1 $2').replace(/([a-z0-9])([A-Z])/g,'$1 $2');}
  function describe(command){
    const exact=named[command.toLowerCase()];if(exact){if(!nativeOutput[command.toLowerCase()])throw Error('Missing output decision: '+command);return {label:exact[0],summary:exact[1]};}
    const match=/^(getall|get|set) (\S+) (\S+)(?: (.*))?$/i.exec(command);
    if(!match)throw Error('Missing command label: '+command);
    const [,verb,type,property,value]=match,scope=scopes[type.split('.').at(-1)]||words(type.split('.').at(-1));
    const meaning=semantics.find(type,property);
    if(!meaning?.summary)throw Error('Missing property explanation: '+command);
    let title=properties[property]||meaning.label,summary=meaning.summary;
    if(property==='MaxMonsters'&&type!=='KFMod.KFGameReplicationInfo'){
      title='Max monsters (game state)';
    }
    if(property==='Score'&&type==='Engine.PlayerReplicationInfo'){
      title='Score / cash';summary='Read player score fields. On KF player objects this is cash; check the returned class before interpreting other player types.';
    }
    if(property==='Ping'&&type==='Engine.PlayerReplicationInfo')summary='Read stored ping fields. KF player objects use a sampled byte: multiply by four for approximate milliseconds; 255 is capped.';
    const event={ET_None:'Regular',ET_SummerSideshow:'Summer',ET_HillbillyHorror:'Halloween',ET_Halloween:'Halloween',ET_TwistedChristmas:'Christmas'}[value];
    const suffix=verb.toLowerCase()==='get'?' (default)':value==='HIDECLASSES'?' (live only)':event?' ('+event+')':'';
    if(verb.toLowerCase()==='set'){
      const action=setters[type+' '+property];if(!action)throw Error('Missing setter explanation: '+command);
      summary=action+' Raw SET can restrict progression until server restart.';
    }else if(verb.toLowerCase()==='get')summary+=' Class defaults may differ.';
    return {label:(verb.toLowerCase()==='set'?'Set ':'')+title+' - '+scope+suffix,summary};
  }
  function outputPolicy(command){
    const native=nativeOutput[command.toLowerCase()];
    if(native)return {mode:native[0],reason:native[1]};
    const match=/^(getall|get|set) (\S+) (\S+)(?: (.*))?$/i.exec(command);
    if(!match)throw Error('Missing output decision: '+command);
    const [,verb,type,property]=match,meaning=semantics.find(type,property);
    if(!meaning?.summary)throw Error('Missing property explanation: '+command);
    if(verb.toLowerCase()==='set')return {mode:'action',reason:'Preserve SET replies; acceptance alone does not prove live application, persistence or progression safety.'};
    if(verb.toLowerCase()==='get')return {mode:'scalar',reason:'GET normally returns a bare value with no class/property identity; keep it raw in the shared buffer. '+meaning.summary};
    const rawKinds={raw:'Keep the value in its original scale.',count:'Keep the reported count; do not infer totals or remaining quantities.',index:'Keep the index; do not add one or treat it as a count.',text:'Preserve arbitrary text verbatim.',identifier:'Keep the identifier without guessing a name or external identity.',unscaled:'Keep the raw number; no reliable additional unit or enum mapping is asserted.',mask:'Keep bits raw; required context for a full interpretation is absent.',code:'Keep the numeric code; no complete named enum is established.',calendar:'Keep the calendar component; no timezone or combined date is supplied.',coordinate:'Keep the engine coordinate; no real-world distance conversion is asserted.'};
    if(rawKinds[meaning.kind])return {mode:'labeled-raw',reason:rawKinds[meaning.kind]+' '+meaning.summary};
    if(!['boolean','difficulty','length','result','event','collection','ping','network','pauser','lobby','seconds','minutes','timestamp','percent','multiplier','ratio','tick'].includes(meaning.kind))throw Error('Unknown output kind: '+meaning.kind);
    return {mode:'translated',reason:'Translate '+meaning.kind+' only in an identified record from the known returned class; preserve unknown values and default/object provenance.'};
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={describe,outputPolicy};else window.ModernAdmin.commandLabels={describe,outputPolicy};
})();
