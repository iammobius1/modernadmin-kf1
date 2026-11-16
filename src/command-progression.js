/* SPDX-License-Identifier: GPL-3.0-only */
// Build-time assessments: execution evidence remains in command-evidence.js.
// Facts contain identifiers and bounded scan results, never proprietary bodies.
const facts=require('./command-body-facts.json');
const labels={read:'Inspection only',process:'Process progression restriction',actor:'Stats-actor progression restriction',conditional:'Conditional / delegated effects',bounded:'No direct flag write in reviewed body',context:'Outside dedicated WebAdmin route',disruptive:'Lifecycle / service disruption',unresolved:'Unresolved implementation effects'};
const ref='docs/ELIGIBILITY-AND-VAC.md';
function assessment(code,detail,extra={}){
  return {code,label:labels[code],detail,mechanism:'No specific progression flag write established',scope:'Dedicated server and remote clients',lifetime:'No reset guarantee inferred',basis:'Static inspection; no new runtime progression test',limits:'A command assessment is not package approval, VAC certification or proof of persistent client progression.',references:[ref],...extra};
}
function rawSet(detail){return assessment('process',detail||'Ordinary resolved class/property SET can reach GlobalSetProperty and then write GKilledChild, including config properties and unchanged values.',{
  mechanism:'GKilledChild = 0x23319412',scope:'Process executing Core StaticExec; server stats mutation/replication gates consult this state',
  lifetime:'Map travel does not clear the sentinel; restart the affected process. Reissuing SET can set it again.',
  limits:'Requires dispatch to Core and successful class/property resolution. INI/input target-prefix exceptions exist; ini:Section.Key resolves a configured class mapping, not an arbitrary class name. Other handlers may consume the command first. This does not describe Valve enforcement.',
  references:[ref,'Linux Core UObject::StaticExec 0x0845d1fe; write 0x0845ddb0','Windows Core write 0x10151667','Linux UGameEngine::Exec 0x08129874 -> UEngine::Exec -> Core']});}
const actorReset='Affected stats actor remains flagged; a fresh stock stats actor on normal map travel starts clear unless the condition is reapplied. No process restart requirement is established for this flag alone.';
function script(row){
  const [command,context]=row,key=context+'|'+command,f=facts[key];
  if(!f)return assessment('unresolved','No body assessment exists for this exact declaration/context.');
  const cls=context.slice(8),name=command.split(' ')[0],variants=f.variants;
  const calls=[...new Set(variants.flatMap(v=>v.calls))],writes=[...new Set(variants.flatMap(v=>v.writes))];
  const extra={references:[f.source,ref],review:'body',bodyFacts:{variants:variants.length,calls,writes,hashes:variants.map(v=>v.bodyHash)},
    scope:'Declared script receiver: '+cls+'. WebAdmin engine Exec also tries the active GameInfo ScriptConsoleExec, but not the full player/controller chain. See the separate routing decision for this exact spelling.',
    limits:'Direct-body review, including recorded state variants; helper/native calls, virtual dispatch and custom subclasses are not a complete transitive proof. No new WebAdmin reachability or progression test.'};
  const make=(code,text,more={})=>assessment(code,text,{...extra,...more});
  if(cls==='KFMod.KFGameType'&&name==='DumpZedSquads')return make('conditional','Reachable GameInfo exec. LoadUpMonsterListFromGameType dynamically loads configured monster classes and calls their PreCacheAssets methods. Local squad arrays and script Log output do not make the entire operation a pure read.',{mechanism:'Configured package loading and precache callbacks',lifetime:'Loaded-package and callback effects depend on selected classes; not blanket-cleared.'});
  if(cls==='KFMod.KFGameType'&&['KillZeds','AddBots','AddNamedBot'].includes(name))return make('actor',
    'Loops players with a valid replication/stats object and sets bUsedCheats before '+(name==='KillZeds'?'killing zeds.':name==='AddBots'?'adding bots; even a clamped zero count reaches the flag loop.':'delegating bot creation to the parent.'),
    {mechanism:'bUsedCheats = true',lifetime:actorReset});
  if(cls==='KFMod.KFPlayerController'&&['BWEffect','FreeCamera','KillAll'].includes(name))return make('actor',
    (name==='KillAll'?'Authority role and an existing stats object are required. ':'An existing stats object is required; the assignment has no standalone-only guard. ')+
    'This specific receiver writes bUsedCheats when its body runs; a similar native token or base-class method is not equivalent.',{mechanism:'bUsedCheats = true',lifetime:actorReset});
  if(variants.some(v=>v.cheatWrite)){
    const known=(cls==='KFMod.KFCheatManager'&&name==='EnableCheats')||(cls==='KFMod.KFPlayerController'&&['FOV','Mutate','BehindView','ToggleBehindView','SwitchTeam','ChangeTeam'].includes(name));
    if(!known)throw Error('Unreviewed flag writer '+key);
    return make('conditional','The direct bUsedCheats assignment is guarded by NM_Standalone and does not run on a dedicated server.'+(name==='BehindView'?' It additionally requires B=true.':'')+(name==='Mutate'?' The inherited ServerMutate path delegates to the installed mutator chain; its effects depend on that implementation.':' Parent/helper behavior and receiver routing still matter.'),
      {mechanism:'Standalone-only bUsedCheats write; not a dedicated-server trigger from this assignment',lifetime:'No dedicated-server restriction from this assignment; delegated effects have their own lifetime.'});
  }
  if(variants.every(v=>v.empty))return make('bounded','All indexed bodies for this declaration are empty or have no script body. No script assignment is present. An override/native implementation is a separate assessment.',{mechanism:'No direct script flag write',lifetime:'No script state change in the indexed body'});
  if(cls==='UnrealGame.DeathMatch'&&['AddBots','AddNamedBot'].includes(name))return make('conditional','This base body has no direct cheat write, but a KFGameType receiver overrides '+name+' and flags players before adding bots. Do not apply base-body results to KF virtual dispatch.',{mechanism:'KF override writes bUsedCheats',lifetime:actorReset});
  if(cls==='Engine.PlayerController'&&name==='KillAll')return make('conditional','The base body destroys actors and reports a cheat through the game-profile helper. KFPlayerController overrides this method and writes bUsedCheats on authority with a stats object.',{mechanism:'KF override writes bUsedCheats',lifetime:actorReset});
  if(name==='Mutate'||['Admin','AdminDebug','DLO','CauseEvent'].includes(name)||cls==='XAdmin.AdminIni'&&['Game','Mutators','Bots'].includes(name))return make('conditional',
    'Delegates to '+(name==='Mutate'?'ServerMutate / installed mutators':name==='Admin'||name==='AdminDebug'?'an argument-supplied console command':name==='DLO'?'an argument-selected loaded class/package':name==='CauseEvent'?'event recipients':cls+'.'+name+' helpers and selected arguments')+'. Class/package choices, dispatch and invoked operations determine progression effects; the outer declaration has no direct flag assignment.',{mechanism:'Target-dependent; may reach flag writers or package checks'});
  if(calls.includes('DynamicLoadObject')||calls.includes('TriggerEvent'))return make('conditional','Loads an argument-selected class or invokes event recipients. No direct flag write occurs in the body, but loaded code, constructors and delegated effects must be assessed for the selected target.',{mechanism:'Package/receiver-dependent; no blanket whitelist result'});
  if(variants.some(v=>v.consoleDispatch)){
    const literals=variants.flatMap(v=>v.consoleLiterals);
    const ini=literals.some(s=>/^set ini:/i.test(s));
    return make('conditional',ini?'Uses literal ini: targets for client audio/render configuration. Those resolved INI-prefix SET paths avoid the ordinary Core sentinel write; this is not a general exemption for other SET arguments.':'Dispatches another console command: '+(literals.join('; ')||'argument supplied at runtime')+'. Review that exact invocation and its receiver separately.',{mechanism:ini?'INI-prefix exception in Core SET; other effects remain receiver-specific':'Nested console dispatch'});
  }
  const notes=[];
  if(variants.some(v=>v.cheatGate))notes.push('Calls areCheatsEnabled; the KF override returns true in multiplayer without writing bUsedCheats. Gate success does not establish WebAdmin reachability.');
  if(calls.includes('ReportCheat'))notes.push('ReportCheat delegates to CurrentGameProfile when present; its name alone does not prove a KF stats-actor write.');
  if(variants.some(v=>v.debugGate))notes.push('RODebugMode gates at least one path; it was not enabled for testing.');
  if(variants.some(v=>v.standaloneMention))notes.push('Body contains a NetMode condition; it must be evaluated for the selected branch, not treated as a blanket multiplayer guarantee.');
  if(variants.some(v=>v.superCalls.length))notes.push('Parent dispatch: '+[...new Set(variants.flatMap(v=>v.superCalls))].join(', ')+'.');
  if(name==='GrantAchievement')notes.push('Direct achievement-state editing is not an operator feature; the body has a standalone-only return gate.');
  if(name==='ToggleZeds'&&cls==='KFMod.KFCheatManager')notes.push('Directly changes bDisableZedSpawning and saves config; this is not raw SET and does not itself traverse the Core SET sentinel branch.');
  return make('bounded','No direct bUsedCheats assignment or raw SET dispatch found in the indexed body. '+notes.join(' '),{mechanism:'Bounded negative evidence; not full-callgraph clearance',lifetime:writes.length?'Ordinary assignments/config saves may persist independently of progression flags.':'Helper effects can outlive this invocation.'});
}
// Parser tokens are intentionally keyed by dispatcher: START in a profiler is
// not UGameEngine START, and a native SET token is not a script SetName method.
function native(row){
  const [command,context]=row,token=command.toUpperCase(),handler=context.slice(8);
  const make=(code,text,extra={})=>assessment(code,text,{review:'native-family',references:[row[4],ref],...extra});
  if(token==='SET'&&['UGameEngine::Exec','UObject::StaticExec'].includes(handler))return rawSet(handler==='UGameEngine::Exec'?'The engine SET branch is not the final safety gate: permitted config writes can fall through to Core and set GKilledChild. Non-config handling also writes the distinct GCDKS global; no direct reader of GCDKS was established.':undefined);
  if(['UViewport::Exec','UClient::Exec','UInput::Exec'].includes(handler))return make('context','Token in '+handler+'; requires client viewport/input/render context. It is not a dedicated-server WebAdmin feature. No progression clearance is inferred for running it on a client.',{scope:'Client-side dispatcher; outside dedicated WebAdmin route'});
  if(handler==='FStatGraph::Exec')return make('bounded','GRAPH and its options reach the engine graph object allocated by UEngine::Init, including on dedicated servers. They alter graph display/scaling state, with no dedicated viewport to display it. Earlier client-only routing inference was incorrect.',{mechanism:'Graph display/scaling state; no progression setter in the reviewed branches',review:'native-branch'});
  if(handler==='UEngine::Exec'){
    if(token==='CLOCK')return make('bounded','Toggles GIsClocking (0x0890d2ac); instrumentation, not a read of a clock. No progression setter in this branch.',{review:'native-branch'});
    if(['STAT','CRACKURL'].includes(token))return make('bounded','Engine diagnostic/parser family. STAT changes display flags; CRACKURL parses and prints a URL without travel. See routing for full syntax and output.',{review:'native-branch'});
    if(token==='FLUSH')return make('disruptive','Flushes engine resources; can cause reload/cost. No evidence this clears GKilledChild or establishes progression eligibility.');
    return make('context','Render/statistics option or nested token under UEngine::Exec. A ParseCommand token is not necessarily a standalone invocation; no effective dedicated WebAdmin workflow established.');
  }
  if(handler==='UGameEngine::Exec'){
    if(['GETCURRENTTICKRATE','GETMAXTICKRATE','NAMECOUNT'].includes(token))return make('read','Engine counter read; no property write requested.',{lifetime:'No progression mutation requested'});
    if(['START','OPEN','MAP','SERVERTRAVEL','DISCONNECT','RECONNECT','EXIT','QUIT','CANCEL'].includes(token))return make('disruptive','Connection/travel/process-control family. Map travel is not a GKilledChild reset; loaded game type, URL options and custom length can reapply stats-actor restrictions. Exact branch/arguments matter.',{mechanism:'Lifecycle and selected game configuration',lifetime:'Travel recreates map actors; only process termination/restart resets process globals.'});
    if(token==='SAY')return make('bounded','Broadcast path; no direct progression write established. The separately tested stock WebAdmin SAY wrapper has its own execution evidence.');
    if(['SUPPRESS','UNSUPPRESS'].includes(token))return make('bounded','Changes log-category visibility, not evidence of changing progression flags. Hidden output cannot establish eligibility.');
    if(['SAVE','SAVEGAME'].includes(token))return make('conditional','Persistence/save family; selected branch and game mode govern availability. Saving does not certify eligibility or reset existing flags.');
    if(token==='SOUND_REBOOT')return make('context','Audio reinitialization; no useful dedicated-server WebAdmin operation established.');
    if(token==='GSPYLITE')return make('context','Calls appLaunchURL with GSpyLite.exe and empty arguments (Linux 0x0812aa1b). This is a legacy application launch attempt, not server discovery/uplink control. No dedicated WebAdmin purpose.',{review:'native-branch'});
  }
  if(handler==='UObject::StaticExec'){
    if(['MEM','DUMPNATIVES','GET','GETALL'].includes(token))return make('read','Inspection family. GET/GETALL return class defaults/objects and do not invoke GlobalSetProperty. Bare tokens still require appropriate arguments; output cost can be high.',{lifetime:'No progression mutation requested'});
    if(['HASH','CLASSES','REFS','REFMAP','DEPENDENCIES','ISACOUNT','LIST','VFHASH','LINKERS','DUMP'].includes(token))return make('read','Nested OBJ inspection token, not necessarily usable alone. No property edit requested; large output and sensitive object contents remain separate concerns.',{lifetime:'No progression mutation requested'});
    if(token==='HIDECLASSES')return make('read','GETALL option parsed at Linux 0x0845d659; filters class-default rows in the object/property output. It is not a standalone class mutation command.',{review:'native-branch',lifetime:'No progression mutation requested'});
    if(token==='MARKCHECK')return make('read','OBJ MARKCHECK iterates objects and logs those without the mark bit (Linux 0x0845e330-0x0845e3fa). No setter or progression write in this branch; output can be large.',{review:'native-branch',lifetime:'No progression mutation requested'});
    if(token==='ISARESET')return make('bounded','OBJ ISARESET only logs that TRACK_ISA is not defined in this Linux build (0x0845ed7d-0x0845eda5). No reset/write takes place in this branch.',{review:'native-branch',lifetime:'No mutation in this build branch'});
    if(token==='MARK')return make('bounded','OBJ MARK sets object bookkeeping flag 0x08000000 while iterating objects (0x0845e296-0x0845e31a). This is not GKilledChild or bUsedCheats. No progression write in this branch; downstream uses of object flags are outside this bounded review.',{review:'native-branch',lifetime:'Object bookkeeping state, not a progression reset'});
    if(token==='GARBAGE')return make('disruptive','OBJ GARBAGE invokes UObject::CollectGarbage (0x0845e26b), temporarily changes a collection-related global and restores it. No direct progression sentinel write in the branch; destruction callbacks and collection pauses prevent treating it as a routine read.',{review:'native-branch'});
    if(token==='POKE')return make('conditional','Resolves class, individual object and property, then invokes property import and an object virtual callback (0x0845e1b1, 0x0845e1c9). The enclosing branch has no direct GKilledChild assignment. Target/property and callback effects remain conditional; this is not a reviewed SET replacement.',{review:'native-branch',mechanism:'Object property mutation and virtual callbacks',lifetime:'Target-dependent; no progression reset guaranteed'});
    if(['OBJ','PROFILESCRIPT','START','STOP','RESET','GTIME'].includes(token))return make('conditional','Object/profiling command family or nested option. Effects depend on the full invocation; do not classify a bare dispatcher token as a standalone safe command.');
  }
  if(handler==='USystem::Exec'){
    if(token==='MEMSTAT')return make('read','Memory diagnostic; tested Linux build reports unavailable. No progression write requested.');
    return make('disruptive','System/debug dispatcher token: process exit/relaunch or deliberate fault/resource-exhaustion branches. Nested APP/DEBUG syntax matters. No operator promotion or runtime fault test.',{mechanism:'Process/service disruption, not an established VAC trigger'});
  }
  if(handler==='ULevel::Exec'&&token.startsWith('SHOW'))return make('context','The collision/overlap diagnostic returns before changing state when NetMode is not NM_Standalone; recognized no-op on a dedicated server.',{mechanism:'Standalone guard prevents state change',lifetime:'No dedicated-server effect',review:'native-branch'});
  if(['ULevel::Exec','UDemoRecDriver::Exec'].includes(handler))return make('conditional','Demo recording/playback control. File, playback and level-lifecycle effects depend on the full invocation; no progression certification from parser presence.');
  if(['UNetConnection::Exec','UNetDriver::Exec','FMemCache::Exec'].includes(handler))return make('read','Connection/cache diagnostic read. Receiver availability, identifiers in output and output cost are separate from progression effects.',{lifetime:'No progression mutation requested'});
  return make('unresolved','No specific branch assessment for this token/dispatcher; do not infer effects from its name.');
}
function classify(row){
  const [command,context]=row;
  if(context.startsWith('Script:'))return script(row);
  if(/^set\s+ini:/i.test(command))return assessment('conditional','An ini:Section.Key class target can use the Core SET prefix exception. Resolve the actual configured class before reasoning about the property; this is not a general class-name prefix or a clearance for arbitrary mutations.',{mechanism:'INI-prefix exception, subject to resolution and dispatch',lifetime:'Does not clear an already-set process sentinel',references:[ref]});
  if(/^set\s/i.test(command))return rawSet();
  if(/^get(?:all)?\s/i.test(command)||context==='Native reads')return assessment('read','Inspection invocation; reading a progression flag or configuration value does not set it. Defaults and returned flags alone do not prove persistent progression.',{review:'read-family',mechanism:'No progression mutation requested',lifetime:'No flag reset or mutation requested',references:[row[4],ref]});
  if(row[3]==='Handler inspected')return assessment('bounded',command==='pause'?'Stock WebAdmin directly changes match pause state, including its tested admin-gate bypass. No raw SET or direct cheats-used assignment in this handler path.':'Stock WebAdmin broadcasts chat through its own handler. No raw SET or direct cheats-used assignment in this handler path.',{review:'handler',lifetime:'Pause persists until toggled/unpaused; announcements do not reset eligibility.',references:[row[4],ref]});
  if(context.startsWith('Native:'))return native(row);
  return assessment('unresolved','No reviewed progression rule for this invocation/context.');
}
module.exports={classify,labels};
