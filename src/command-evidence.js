/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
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
    ['set KFMod.KFGameType SpecialEventType ET_TwistedChristmas','Set Christmas zeds for the next map']
  ];
  const source='XWebAdmin/Classes/xWebQueryCurrent.uc';
  const additions=[...controls.map(([command,purpose])=>[command,'WebAdmin control',purpose,'Seasonal round trip','KFMod/Classes/KFGameType.uc',0]),
    ['set KFMod.KFGameType SpecialEventType ET_SummerSideshow','WebAdmin candidate','Set Summer appearance for the next map','Seasonal source only','KFMod/Classes/KFGameType.uc',0],
    ['set KFMod.KFGameType SpecialEventType ET_HillbillyHorror','WebAdmin candidate','Set Halloween appearance for the next map','Seasonal source only','KFMod/Classes/KFGameType.uc',0],
    ['say <message>','WebAdmin candidate','Broadcast a chat announcement','Handler inspected',source,0],
    ['pause','WebAdmin candidate','Toggle pause/unpause; affects the whole match','Handler inspected',source,0]
  ];
  const presets=[...readouts.map(([c,d])=>[c,'Read '+d+'. Does not change gameplay; inspect object/default labels.']),...controls.map(([c,d])=>[c,d+'. Takes effect on normal map travel; does not load a map.'])];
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
    if(readout&&/ (SpecialEventType|MonsterCollection)$/.test(command))conditions='Empty private server; used to read configured and active appearance during the regular/Christmas normal-map-travel round trip. Real-client visuals and other seasonal variants not verified.';
    const control=controls.find(([c])=>c===command);
    if(control){use={code:'control',text:'WebAdmin control',reason:control[1]};execution={code:'lifecycle',text:'WebAdmin write and subsequent readback tested'};meaning={code:'observed',text:'Expected active monster collection observed after normal map travel'};conditions='Empty private server; Christmas setting applied, normal map travel, active collection checked, regular setting and original map restored. Reboot persistence and real-client visuals not verified.';effects={code:'change',text:'Changes next-map seasonal appearance. Original settings restored; VAC flag stayed true. Perk progression not tested.'};}
    if(legacy==='Seasonal source only'){execution={code:'source',text:'Shared seasonal implementation inspected; this variant not live-tested'};meaning={code:'source',text:'Enum and next-map behavior supported by source; this variant needs an end-to-end trial'};effects={code:'change',text:'Changes next-map seasonal appearance; this variant was not executed in the audit.'};}
    if(legacy==='Handler inspected'){execution={code:'source',text:'Explicit stock WebAdmin handler inspected; no dedicated live trial recorded here'};meaning={code:'source',text:description+'; implementation-backed'};effects={code:'change',text:command==='pause'?'Changes match pause state. Toggle rather than an explicit desired state.':'Sends an announcement visible to connected players.'};}
    return {command,context,description,source:reference,execution,meaning,conditions,effects,use,
      eligibility:'Not certified: VAC status and default cheat flags do not prove whitelist eligibility or persistent perk progression.',
      insertable:use.code==='readout'||use.code==='control',responseRead:!!readInsert};
  }
  function enrich(data){return {...data,meta:{...data.meta,evidenceSchema:2},records:[...data.records,...additions].map(classify)};}
  const api={enrich,classify,presets};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.ModernAdmin.commandEvidence=api;
})();
