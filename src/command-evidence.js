/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  const validation=typeof module!=='undefined'&&module.exports?require('./command-validation.js'):window.ModernAdmin.commandValidation;
  const progression=require('./command-progression.js');
  const routing=require('./command-routing.js');
  const disposition=require('./command-disposition.js');
  // Promotion is explicit. A successful property dump never promotes itself into the product.
  const readouts=[
    ['getmaxtickrate','Effective server tick cap'],
    ['getcurrenttickrate','Current server tick rate'],
    ['getall KFMod.KFGameReplicationInfo WaveNumber','Wave index (zero-based)'],
    ['getall KFMod.KFGameReplicationInfo FinalWave','Final wave index'],
    ['getall KFMod.KFGameReplicationInfo MaxMonsters','Remaining-zed HUD counter'],
    ['getall KFMod.KFGameReplicationInfo TimeToNextWave','Trader countdown'],
    ['getall KFMod.KFGameReplicationInfo bWaveInProgress','Wave activity'],
    ['getall KFMod.KFGameReplicationInfo ElapsedTime','Elapsed game clock'],
    ['getall KFMod.KFGameType ZombiesKilled','Zeds killed this wave; resets for a new wave'],
    ['getall KFMod.KFGameType bTradingDoorsOpen','Trader doors open'],
    ['getall KFMod.KFGameType GameDifficulty','Active difficulty'],
    ['get KFMod.KFGameType SpecialEventType','Configured next-map seasonal appearance'],
    ['getall KFMod.KFGameType MonsterCollection','Active monster collection']
  ];
  const controls=[
    ['set KFMod.KFGameType SpecialEventType ET_None','Set regular zeds for the next map'],
    ['set KFMod.KFGameType SpecialEventType ET_TwistedChristmas','Set Christmas zeds for the next map'],
    ['set KFMod.KFGameType SpecialEventType ET_SummerSideshow','Set Summer zeds for the next map'],
    ['set KFMod.KFGameType SpecialEventType ET_HillbillyHorror','Set Halloween zeds for the next map']
  ];
  const source='XWebAdmin/Classes/xWebQueryCurrent.uc';
  const additions=[...controls.map(([command,purpose])=>[command,'WebAdmin control',purpose,'Seasonal round trip','KFMod/Classes/KFGameType.uc',0]),
    ['say <message>','WebAdmin candidate','Broadcast a chat announcement','Handler inspected',source,0],
    ['pause','WebAdmin candidate','Toggle pause/unpause; affects the whole match','Handler inspected',source,0]
  ];
  for(const [cls,p,d,limits,ref] of validation.settings)for(const kind of ['get','getall','set'])additions.push([kind+' '+cls+' '+p+(kind==='set'?' <value>':''),'Configuration: '+cls,d,kind==='set'?'Config lifecycle':'Config readback',ref,kind==='set'?0:1]);
  const presets=[...readouts.map(([c,d])=>[c,'Read '+d+'. Does not change gameplay; inspect object/default labels.']),...controls.map(([c,d])=>[c,d+'. Takes effect on normal map travel; does not load a map.']),['say <message>','Broadcast through stock WebAdmin; replace the message placeholder.'],['pause','Toggle pause for the entire match. Check the current pause state first.'],...validation.settings.flatMap(([cls,p,d,limits])=>[['get '+cls+' '+p,'Configured default: '+d+'. '+limits],['getall '+cls+' '+p,'Active objects and defaults: '+d+'. '+limits],['set '+cls+' '+p+' <value>','Change and persist '+d+'. Replace <value>. '+limits]])];
  function classify(row){
    const [command,context,description,legacy,reference,readInsert]=row;
    const response=legacy.startsWith('Verified'),knownRead=response||!!readInsert;
    let execution={code:response?'response':legacy.startsWith('Unavailable')?'unavailable':legacy==='No console result confirmed'?'unconfirmed':context.startsWith('Native:')?'parser':'source',text:response?'Live WebAdmin response received':legacy.startsWith('Unavailable')?'Unavailable on tested build':legacy==='No console result confirmed'?'No WebAdmin response confirmed':context.startsWith('Native:')?'Native parser inspected; WebAdmin reachability untested':'Script declaration inspected; WebAdmin reachability untested'};
    let meaning={code:'unknown',text:'Purpose suggested by name or declaration; behavior not validated'};
    let conditions=knownRead?'Empty private server, KF1 Linux 1.0.6.5; single query. Match transitions and populated-server behavior not tested.':'Not executed through WebAdmin in this audit.';
    if(legacy.includes('live objects'))conditions+=' Instantiated objects and defaults were returned; values were not independently correlated with gameplay.';
    else if(legacy.includes('defaults only'))conditions+=' ONLY class defaults returned; no live player object was verified.';
    else if(/^get /i.test(command)&&response)conditions+=' Class default only; not necessarily the running value.';
    let effects={code:knownRead?'read':'unknown',text:knownRead?'Inspection only; no gameplay writes requested. Runtime cost can vary.':'Effects and progression implications not established; not executed.'};
    let use={code:'candidate',text:'Research candidate',reason:'Needs WebAdmin reachability, useful meaning and effects established before product promotion.'};
    if(/^Client/.test(legacy)){use={code:'excluded',text:'Outside WebAdmin scope',reason:'Client/player context; no effective dedicated-server WebAdmin workflow established.'};}
    if(legacy.startsWith('Excluded')){use={code:'excluded',text:'Excluded from operator tools',reason:'Known risk or insufficient safety evidence for this workflow.'};effects={code:'risk',text:legacy.includes('cheat-state')?'Implementation explicitly writes the cheats-used flag. Not executed.':legacy.includes('gameplay/debug')?'Gameplay/debug context with progression risk. Not executed.':'May mutate state, disrupt service or require unsafe testing. Not executed.'};}
    if(legacy.includes('large output')){use={code:'excluded',text:'Unsuitable for normal use',reason:'Returned data but made the shared WebAdmin log slow.'};effects={code:'cost',text:'Observed console slowdown from a large dump; recovered after the rolling buffer cleared.'};}
    if(execution.code==='unavailable'||execution.code==='unconfirmed')use={code:'excluded',text:'No usable response established',reason:execution.text};
    const readout=readouts.find(([c])=>c.toLowerCase()===command.toLowerCase());
    if(readout&&response){use={code:'readout',text:'Useful WebAdmin readout',reason:readout[1]};meaning={code:'source',text:'Meaning supported by implementation inspection and parsed live readback; not an independent in-match measurement.'};}
    if(readout&&/ (SpecialEventType|MonsterCollection)$/.test(command))conditions='Empty private server; configured appearance and active monster collections checked across normal map travel for all four seasonal variants. Real-client visuals not verified.';
    const control=controls.find(([c])=>c===command);
    if(control){use={code:'control',text:'WebAdmin control',reason:control[1]};execution={code:'lifecycle',text:'WebAdmin write and subsequent readback tested'};meaning={code:'observed',text:'Expected active monster collection observed after normal map travel'};conditions='Empty private server; this variant applied and active collection checked after normal map travel. Original settings and map restored. Reboot persistence and real-client visuals not verified.';effects={code:'change',text:'Changes next-map seasonal appearance. Original settings restored; VAC flag stayed true. Perk progression not tested.'};}
    if(legacy==='Seasonal source only'){execution={code:'source',text:'Shared seasonal implementation inspected; this variant not live-tested'};meaning={code:'source',text:'Enum and next-map behavior supported by source; this variant needs an end-to-end trial'};effects={code:'change',text:'Changes next-map seasonal appearance; this variant was not executed in the audit.'};}
    if(legacy==='Handler inspected'){execution={code:'lifecycle',text:'Stock WebAdmin handler exercised on the empty private server'};meaning={code:'observed',text:command==='pause'?'Live Level.Pauser set and cleared; also tested with bAdminCanPause=False':'Unique announcement observed in the shared WebAdmin chat buffer'};conditions='Empty private server, original state restored. Connected-client display and paused simulation timing were not independently measured.';effects={code:'change',text:command==='pause'?'Changes match pause state. Toggle rather than an explicit desired state; bypasses the player-admin pause gate.':'Broadcasts an announcement; message content can be seen by connected players.'};use={code:'control',text:'WebAdmin control',reason:description};}
    const setting=validation.settings.find(([cls,p])=>new RegExp('^(get|getall|set) '+cls.replaceAll('.','\\.')+' '+p+'(?: <value>)?$','i').test(command));
    if(setting){
      const [cls,p,d,limits]=setting,write=command.startsWith('set '),objects=command.startsWith('getall ');
      use={code:write?'control':'readout',text:write?'WebAdmin control':'Useful WebAdmin readout',reason:d};
      execution={code:write?'lifecycle':'response',text:write?'Config write, immediate readback, map travel and process restart tested':'Default and instantiated-object reads exercised across the configuration lifecycle'};
      meaning={code:p==='ServerName'||p==='MaxPlayers'?'observed':'source',text:d+'. '+limits};
      conditions='Empty Linux private server. Configured values survived map travel and process restart; all original INI files and map restored. '+(p==='MaxPlayers'?'Live/A2S capacity changed immediately, then startup/travel options overrode it to six while the default remained five. ':cls==='xVoting.xVotingHandler'?'Live object changed immediately. Disabling both vote features removed the handler on the next map; later GETALL returned defaults only. ': 'Live object values also checked after map travel and restart. ')+(objects?'Inspect object labels; defaults are not proof that a handler exists. ':!write?'GET returns the configured class default, not necessarily an active value. ':'')+'Client admission, voting outcomes and perk progression were not exercised.';
      effects={code:write?'change':'read',text:write?'Changes live objects and saves configuration. Changes can affect players; initialization and URL options can override values. Replace <value> using the documented limits.':'Read-only inspection; distinguishes configuration defaults from live objects.'};
    }
    if(context==='Properties: XWebAdmin.UTServerAdminSpectator'&&!setting&&!readout){use={code:'excluded',text:'WebAdmin implementation internals',reason:'This query inspects the WebAdmin spectator and inherited controller state; it is not a roster of connected players.'};meaning={code:'source',text:'Property belongs to the WebAdmin spectator/controller inheritance chain; empty-server response does not validate player behavior.'};}
    if(context.startsWith('Script:')&&legacy==='Context-dependent; not live-tested'){execution={code:'source',text:'Script declaration found; Actor-to-engine WebAdmin dispatch traced in Linux and Windows binaries'};conditions='Ordinary WebAdmin commands use Level.ConsoleCommand -> engine Exec. The player-console route also traverses player/controller ScriptConsoleExec. This declaration alone does not bridge those routes; no successful WebAdmin invocation recorded.';}
    if(['playerlist','listplayers','infoquery','getweaponstats','getping','getloss'].includes(command.toLowerCase())){
      execution={code:'unconfirmed',text:'Exact invocation tested through WebAdmin; no new console response'};
      conditions='Empty private server. A known read before each probe distinguished new output from the shared rolling buffer. Linux/Windows dispatch traces and script bodies inspected; player-console execution was not tested.';
      use={code:'excluded',text:'No effective WebAdmin workflow',reason:'No usable response through the stock command bridge. Use the Players page for connected players.'};
      effects={code:'read',text:'Only the inspected informational invocation was attempted; no cheat/debug activation requested.'};
      meaning={code:'source',text:command.toLowerCase()==='getweaponstats'?'Published base script body is empty; an exec declaration does not guarantee output.':command.toLowerCase()==='infoquery'?'Player implementation has an additional debug-mode gate; that gate was not enabled.':'Player/admin/connection-context inspection; stock WebAdmin does not supply the same player-console dispatch context.'};
    }
    if(command.toLowerCase()==='namecount'){execution={code:'response',text:'Native command returned a name-table count through WebAdmin'};meaning={code:'observed',text:'Engine name-table allocation count, not a player count'};effects={code:'read',text:'Read-only native engine diagnostic'};use={code:'candidate',text:'Engine diagnostic reference',reason:'Useful for engine research; no routine per-instance administration purpose established.'};conditions='Empty private server; numeric response confirmed. No memory-pressure experiment.';}
    if(command==='SOCKETS'){execution={code:'response',text:'Native network dispatcher returned its Connections header'};meaning={code:'source',text:'Connection diagnostic; empty-server response contained no connected-client rows'};conditions='Empty private server; connection rows, fields and populated-server output size unverified.';effects={code:'read',text:'Read-only connection listing; populated output may contain network identifiers.'};use={code:'candidate',text:'Connection diagnostic candidate',reason:'Needs a populated-server result and a useful privacy-aware presentation.'};}
    const progress=progression.classify(row);
    if(progress.code==='process'){
      use={code:'excluded',text:'Excluded: progression restriction',reason:'Functional write evidence is retained, but ordinary raw SET can set the process-wide progression sentinel. Use a reviewed stock configuration handler or edit configuration while stopped instead.'};
      effects={code:'risk',text:effects.text+' '+progress.detail+' '+progress.lifetime};
    }
    if(context.startsWith('Script:')&&progress.mechanism.startsWith('Standalone-only')){
      effects={code:'conditional',text:'The direct cheats-used write is standalone-only, not a dedicated-server trigger. Delegated effects and receiver availability must be assessed separately.'};
      use={code:'excluded',text:'Excluded: no effective WebAdmin route',reason:'A player/cheat-manager declaration does not establish an effective dedicated-server WebAdmin operation. The standalone flag write is not the exclusion reason.'};
    }
    const final=disposition.assess(row,invocations);
    use={code:final.category==='excluded'?'excluded':final.category==='experimental'?'experimental':/^get|^namecount|^crackurl/i.test(final.canonical||command)?'readout':'control',text:final.category==='excluded'?'Excluded from suggestions':categories[final.category].label,reason:final.purpose};
    if(final.meaning)meaning={code:'source',text:final.meaning};
    else if(meaning.code==='unknown')meaning={code:'source',text:final.purpose};
    const baseRoute=routing.classify(row);
    if(effects.code==='unknown')effects={code:baseRoute.code==='no'||baseRoute.code==='noop'?'none':final.category==='compatible'?/^get|^namecount|^crackurl/i.test(final.canonical||command)?'read':'change':'conditional',text:baseRoute.detail+' '+baseRoute.progression};
    if(execution.code==='parser')execution.text='Native parser inspected; historical live execution not recorded for this entry';
    const route={...baseRoute,operator:final.category==='excluded'?'no':final.category,operatorReason:final.purpose,basis:baseRoute.basis+'; '+final.basis};
    const insertable=!!final.canonical&&final.category!=='excluded';
    return {command,context,description,source:reference,execution,meaning,conditions,effects,use,progression:progress,routing:route,
      disposition:{...final,property:final.property?{declaredBy:final.property.declaredBy,source:final.property.source,line:final.property.line,type:final.property.type}:undefined},
      eligibility:'Not certified: VAC status and default cheat flags do not prove whitelist eligibility or persistent perk progression.',
      insertable,responseRead:!!readInsert};
  }
  function enrich(data){const seen=new Set();return {...data,meta:{...data.meta,evidenceSchema:5,configLifecycleSettings:validation.settings.length,progressionReview:'Dedicated-server body evidence plus scoped routing decisions; historical execution evidence retained'},records:[...data.records,...additions].filter(r=>{const key=r[0].toLowerCase();if(seen.has(key)&&/^get(?:all)? /i.test(r[0]))return false;seen.add(key);return true;}).map(classify)};}
  const compatible=presets.filter(([command])=>!/^set\s/i.test(command));
  // Explicit headless workflows, not a promotion of every reachable parser token.
  // Experimental inclusion does not change historical execution/progression evidence.
  const experimental=[
    ...presets.filter(([command])=>/^set\s/i.test(command)).map(([c,d])=>[c,d+' Ordinary SET can restrict progression until the server process restarts.']),
    ['KillZeds','Kill current zeds and flag current player stats actors as cheat-affected.'],
    ['AddBots <count>','Add bots and flag current player stats actors. Even zero reaches flagging. Replace <count>.'],
    ['AddNamedBot <name>','Add a named bot and flag current player stats actors. Replace <name>.'],
    ['KillBots <count>','Remove bots and change minimum-player state. Zero removes all bots; death/destruction callbacks run.'],
    ['AdminSay <message>','Send a timed HUD/progress announcement. Client presentation has not been verified; replace <message>.'],
    ['SOCKETS','Inspect network connections and channels. Output may contain client network addresses.'],
    ['NAMECOUNT','Read the engine name-table allocation count, not the player count.'],
    ['obj list class=KFGameType','Inspect game-type objects and allocations. Developer diagnostic, not match statistics.'],
    ['obj hash','Inspect the engine object hash table. Output can be large.'],
    ['DEMOREC <name>','Start a server demo recording to disk. Replace <name>; requires a working recording driver and disk space.'],
    ['STOPDEMO','Stop an active demo recording/playback driver. No active driver means no operation.'],
    ['SERVERTRAVEL <map>','Travel to another map. Replace <map>; game options and loaded packages affect progression eligibility.'],
    ['PROFILESCRIPT START','Start script profiling. Adds instrumentation and allocates a call graph.'],
    ['PROFILESCRIPT STOP','Stop script profiling and write a .uprof file on the server.'],
    ['PROFILESCRIPT RESET','Reset profiling data. Does not reset the match or progression restrictions.'],
    ['SUPPRESS <category> SAVE','Suppress a log category; adding a new category with SAVE persists it. Replace <category>.'],
    ['UNSUPPRESS <category>','Resume a log category in memory. This branch does not save configuration. Replace <category>.'],
    ['FLUSH','Flush engine caches. May cause stalls and invokes subsystem callbacks.'],
    ['OBJ GARBAGE','Run garbage collection. May stall the server and invokes object destruction callbacks.']
  ];
  // Resolve the complete property inventory, then deduplicate exact invocations.
  // Category promotion does not rewrite historical live verification.
  const invocations=[...compatible.map(([command,purpose])=>({command,purpose,category:'compatible'})),...experimental.map(([command,purpose])=>({command,purpose,category:'experimental'}))];
  for(const row of require('./command-data.js').records){const p=disposition.property(row);if(p&&p.category!=='excluded'){
    const existing=invocations.find(x=>x.command.toLowerCase()===row[0].toLowerCase());
    if(existing){existing.purpose=p.purpose+' '+existing.purpose;existing.basis=p.basis;}
    else invocations.push({command:row[0],category:p.category,purpose:p.purpose+' GETALL can return defaults as well as instances; read object labels. No automatic polling.',basis:p.basis});
  }}
  for(const [command,category,purpose,basis]of disposition.nativeInvocations)invocations.push({command,category,purpose,basis});
  invocations.push({command:'getall KFMod.KFGameType NumPlayers HIDECLASSES',category:'compatible',purpose:'Read live game population while omitting class defaults. HIDECLASSES is a GETALL suffix.',basis:'UObject::StaticExec GETALL HIDECLASSES branch'});
  for(const name of ['NAMECOUNT','AdminSay <message>']){const i=invocations.find(x=>x.command.toLowerCase()===name.toLowerCase());i.category='compatible';i.basis=name==='NAMECOUNT'?'UGameEngine::Exec 0x08129b4d; numeric reply verified':'Engine/Classes/GameInfo.uc: AdminSay sends progress messages only';}
  compatible.splice(0,compatible.length,...invocations.filter(x=>x.category==='compatible').map(x=>[x.command,x.purpose]));
  experimental.splice(0,experimental.length,...invocations.filter(x=>x.category==='experimental').map(x=>[x.command,x.purpose]));
  const categories={compatible:{label:'Whitelist-compatible',description:'Useful server reads and controls reviewed for stock KF1 progression compatibility. This list does not validate manually typed commands or clear existing restrictions.',commands:compatible},experimental:{label:'Experimental',description:'Headless server controls and diagnostics with broader effects or incomplete end-to-end validation.',commands:experimental}};
  // A convenience subset, not a new progression classification. Preserve the full
  // compatible list and its evidence for users who want more detailed inspection.
  const administrationNames=[
    'getmaxtickrate','getcurrenttickrate','say <message>','AdminSay <message>','pause',
    'getall Engine.GameReplicationInfo ServerName',
    'getall KFMod.KFGameType NumPlayers HIDECLASSES',
    'getall KFMod.KFGameType MaxPlayers','getall KFMod.KFGameType MinPlayers',
    'getall KFMod.KFGameType NumSpectators','getall KFMod.KFGameType MaxSpectators',
    'getall KFMod.KFGameType NumBots','getall KFMod.KFGameType GameDifficulty',
    'getall KFMod.KFGameType KFGameLength','getall KFMod.KFGameType MonsterCollection',
    'getall KFMod.KFGameReplicationInfo WaveNumber','getall KFMod.KFGameReplicationInfo FinalWave',
    'getall KFMod.KFGameReplicationInfo MaxMonsters','getall KFMod.KFGameReplicationInfo TimeToNextWave',
    'getall KFMod.KFGameReplicationInfo bWaveInProgress','getall KFMod.KFGameReplicationInfo ElapsedTime',
    'getall KFMod.KFGameType ZombiesKilled','getall KFMod.KFGameType bTradingDoorsOpen',
    'getall KFMod.KFPlayerReplicationInfo Kills','getall KFMod.KFPlayerReplicationInfo Deaths',
    'getall KFMod.KFPlayerReplicationInfo Score','getall KFMod.KFPlayerReplicationInfo Ping'
  ];
  categories.administration={label:'Server administration',description:'Common announcements, pause and server/player readouts, selected from Whitelist-compatible. All are also available in the full list. Use the Players and Game & map pages for moderation and session changes.',commands:administrationNames.map(name=>{
    const entry=compatible.find(([command])=>command===name);
    if(!entry)throw Error('Administration command is not whitelist-compatible: '+name);
    return entry;
  })};
  const api={enrich,classify,presets:compatible,categories,invocations};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.ModernAdmin.commandEvidence=api;
})();
