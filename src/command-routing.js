/* SPDX-License-Identifier: GPL-3.0-only */
// Decisions for the pinned Linux dedicated server, stock KFMod.KFGameType and
// stock xWebQueryCurrent. Declaration evidence remains separate from dispatch.
const labels={yes:'Reachable',no:'No route to this receiver',syntax:'Requires enclosing syntax',noop:'Recognized without an effective operation',log:'Server-log output',conditional:'Requires the stated target/state',redirect:'Different implementation handles this spelling',unresolved:'Not assessed'};
const none='No command-induced progression restriction in this scoped operation. This does not clear an existing restriction.';
const inactive='No effect from this declaration through the stock WebAdmin route; its body is not invoked.';
const actor='bUsedCheats on affected player stats actors. Fresh normal-map actors start clear unless the condition is reapplied; this is not the process sentinel.';
const process='Resolved ordinary SET writes GKilledChild, including config and unchanged values. Map travel does not clear it; restart the affected process. INI/input prefix exceptions require separate target resolution.';
function result(code,detail,progression=none,extra={}){return {code,label:labels[code],detail,progression,scope:'Linux KF1 1.0.6.5, stock dedicated KFGameType, stock WebAdmin with required privileges',basis:'Native dispatch and published script inspection; see docs/COMMAND-ROUTING.md',...extra};}
const gameCommands={
 killzeds:['KFMod.KFGameType','Flags current players with stats actors, then kills zeds.',actor],
 addbots:['KFMod.KFGameType','Flags current players before bot creation; zero is not a safe trial.',actor],
 addnamedbot:['KFMod.KFGameType','Flags current players before delegating bot creation.',actor],
 killbots:['UnrealGame.DeathMatch','Removes bot controllers/pawns and changes MinPlayers; zero means all bots, not no operation.','No direct flag write or raw SET in KillBots/KillBot. Pawn death, destruction and game callbacks run; custom callbacks need separate review. Not approved as a progression-safe operator control.'],
 adminsay:['Engine.GameInfo','Sends a timed progress/HUD message to player controllers, rather than an ordinary SAY chat message.',none],
 resetgame:['UnrealGame.TeamGame','The inherited stock body is empty. This does not reset the match or progression flags.',none],
 myforceaddbot:['KFMod.KFGameType','Returns immediately while ROLevelInfo.bRODebugMode=False (confirmed on the private server). Enabling debug mode changes this conclusion.',none],
 dumpzedsquads:['KFMod.KFGameType','Builds local squad descriptions, but its helper dynamically loads configured monster classes and invokes PreCacheAssets; output uses script Log, not the WebAdmin reply.','Depends on configured monster packages and their precache implementation. No direct flag writer in the dump body; not a pure read and not blanket-approved.']
};
const stats=new Set('ANIM LIPSINC LIGHT DEFAULT RESET FPS RENDER HARDWARE GAME HISTOGRAPH XBOXMEM MATINEE AUDIO NET ALL NONE'.split(' '));
const obj=new Set('GARBAGE MARK MARKCHECK REFS REFMAP HASH CLASSES DEPENDENCIES ISACOUNT ISARESET LIST VFHASH LINKERS DUMP'.split(' '));
function native(command,handler){
 const t=command.toUpperCase();
 if(['UViewport::Exec','UClient::Exec','UInput::Exec','UNetConnection::Exec'].includes(handler))return result('no',handler+' is not a receiver in Level.ConsoleCommand on the dedicated server. UNetDriver SOCKETS inspects connections; it does not forward arbitrary commands to their Exec methods.',inactive);
 if(handler==='UGameEngine::Exec'){
  if(['GETCURRENTTICKRATE','GETMAXTICKRATE','NAMECOUNT'].includes(t))return result('yes','Returns the engine counter through WebAdmin.');
  if(t==='SET')return result('conditional','Requires a resolved class/property/value; engine checks precede Core SET.',process);
  if(t==='SAY')return result('redirect','SAY with a message is intercepted by WebAdmin and sent through Game.Broadcast.');
  if(t==='SAVE')return result('syntax','Optional SAVE suffix when adding a new category with SUPPRESS <category> SAVE; saves USystem logging configuration. Bare SAVE is not this branch.');
  if(['SUPPRESS','UNSUPPRESS'].includes(t))return result('yes','Changes log-category suppression. SUPPRESS can save USystem configuration when adding a new category with its SAVE suffix; UNSUPPRESS has no equivalent save branch.');
  if(t==='SAVEGAME')return result('conditional','SAVEGAME <numeric slot> reaches UGameEngine::SaveGame (0x08144fcc), which invokes SavePackage (0x0814544b). No dedicated-mode rejection precedes that path.','Save/serialization callbacks and selected game mode matter; this is not a validated KF multiplayer backup/restore or progression-reset operation.');
  if(t==='GSPYLITE')return result('yes','Attempts to launch legacy GSpyLite.exe via appLaunchURL. Not a discovery/uplink setting or a useful headless operation.');
  if(t==='SOUND_REBOOT')return result('yes','Reinitializes the audio subsystem when available; no player audio/viewport exists on a normal dedicated server.');
  if(['OPEN','START','MAP','SERVERTRAVEL','DISCONNECT','RECONNECT','EXIT','QUIT','CANCEL'].includes(t))return result('yes','Engine travel, connection or shutdown handler. Use the stock game/map page for supported travel and the service manager for process control.','Not a blanket graylist trigger. Selected game class, packages, custom length and callbacks determine new-map eligibility. Map travel cannot clear GKilledChild; exiting terminates the process.');
 }
 if(handler==='UEngine::Exec'){
  if(stats.has(t)||t==='STAT')return result(t==='STAT'?'yes':'syntax',(t==='STAT'?'STAT <option>':'STAT '+t)+' changes engine statistics display flags. These are not Steam/perk statistics; the dedicated server has no viewport to display them.');
  if(['RENDEREMULATE','GF1','GF2','XBOX'].includes(t))return result(t==='RENDEREMULATE'?'yes':'syntax','RENDEREMULATE [gf1|gf2|xbox] selects render-emulation capabilities; it provides no headless administration feature.');
  if(t==='CLOCK')return result('yes','Toggles GIsClocking (0x0890d2ac), without a reply. The pinned executable only references that global in CLOCK and STAT flag updates; no native timing consumer was found.');
  if(t==='SHIP')return result('yes','Toggles GShowBuildLabel at 0x0878dca0. It changes build-label display, not shipping mode or gameplay eligibility.');
  if(t==='CRACKURL')return result('yes','Parses and prints the supplied Unreal URL without navigating. Read-only private-server reply verified.');
  if(t==='TEXSTATS')return result('yes','Inspects loaded texture allocations and prints their sizes; diagnostic output can be large.');
  if(t==='FLUSH')return result('conditional','Flushes engine caches and invokes subsystem flush routines.','No direct eligibility setter in the branch; resource lifecycle callbacks and extensions prevent a universal side-effect guarantee. Not a progression reset.');
 }
 if(handler==='FStatGraph::Exec')return result(t==='GRAPH'?'yes':'syntax','GRAPH '+(t==='GRAPH'?'<option>':t)+' controls an engine graph object allocated by UEngine::Init, including on dedicated servers. It is reachable but has no viewport to display the result.');
 if(handler==='ULevel::Exec'||handler==='UDemoRecDriver::Exec'){
  if(t.startsWith('SHOW'))return result('noop','The level diagnostic returns before changing state when NetMode is not NM_Standalone. Dedicated servers cannot enable it through this branch.');
  if(t==='DEMOPLAY'||t==='DEMODUMP')return result('conditional','Recognized demo playback/export spelling, but the level implementation assumes Client.Viewports[0] (0x08162366 / 0x08162a41). Not a supported headless operation; no failure trial was performed.','Invalid dedicated viewport workflow; not an eligibility-reset or server-recording control.');
  return result('conditional','Demo command; the level receives it, or an existing demo driver consumes it first. STOPDEMO needs an active demo driver. Recording writes files; playback changes level/session state.','Not a direct cheats-used setter. Loaded playback content, recording driver and lifecycle callbacks are separate inputs; not certified as a gameplay/progression workflow.');
 }
 if(handler==='UNetDriver::Exec')return result('yes','SOCKETS writes a connections/channel listing to the supplied reply device. Empty-server header verified; populated rows can disclose network identifiers.');
 if(handler==='FMemCache::Exec')return result('yes','DUMPCACHE inspects engine cache entries; developer diagnostic with potentially large output.');
 if(handler==='USystem::Exec'){
  if(t==='MEMSTAT'||t==='APP')return result('noop',t+' is explicitly compiled as unavailable in this Linux build.');
  if(['DEBUG','CRASH','GPF','RECURSE','EATMEM'].includes(t))return result('no','DEBUG <operation> is rejected by stock WebAdmin before engine dispatch. The nested operation alone does not invoke the DEBUG branch.',inactive);
  if(t==='EXIT')return result('redirect','The earlier UGameEngine EXIT branch handles this spelling and requests process shutdown.','Process termination, not a command-induced map graylist.');
  if(t==='RELAUNCH')return result('yes','Attempts an external relaunch using legacy executable paths. Not container/service management.','Process lifecycle; not an eligibility-reset API or a guaranteed successful relaunch.');
 }
 if(handler==='UObject::StaticExec'){
  if(t==='SET')return result('conditional','Requires resolved class/property/value; see the specific SET invocation.',process);
  if(t==='POKE')return result('conditional','POKE <class> <object> <property> <value> resolves all three selectors, imports the value and invokes a virtual object callback.','Target/property/callback-dependent. No direct GKilledChild write in POKE itself; arbitrary object editing cannot receive a universal progression guarantee.');
  if(t==='MEM')return result('log','Calls allocator DumpAllocs. The Linux ANSI allocator logs “Allocation checking disabled” to GLog, not the WebAdmin reply device. No reply does not mean no dispatch.');
  if(t==='DUMPNATIVES')return result('log','Prints native-slot diagnostics to GLog rather than the captured WebAdmin reply.');
  if(t==='GET'||t==='GETALL')return result('yes',t+' <class> <property> inspects existing class defaults/objects. Does not call the setter. Requires a valid class and property.');
  if(t==='HIDECLASSES')return result('syntax','GETALL <class> <property> HIDECLASSES suppresses class-default rows; HIDECLASSES alone is not a command.');
  if(t==='OBJ')return result('syntax','OBJ is a command family. Choose a full OBJ subcommand; inspection and mutation branches are not interchangeable.','Subcommand-dependent: see the individually cataloged OBJ branches.');
  if(obj.has(t)){
   if(t==='GARBAGE')return result('syntax','OBJ GARBAGE invokes garbage collection and object destruction.','No direct flag writer in the branch; destruction callbacks depend on loaded classes. Excluded from routine controls.');
   if(t==='MARK')return result('syntax','OBJ MARK sets object bookkeeping bit 0x08000000 for later mark diagnostics. It is not a cheats-used or GKilledChild write.');
   if(t==='ISARESET'||t==='ISACOUNT')return result('syntax','OBJ '+t+' reports TRACK_ISA is not defined in this Linux build; no useful tracking operation.');
   return result('syntax','OBJ '+t+' is an object diagnostic, not a standalone command. Large/internal dumps are research tools, not routine operator controls.');
  }
  if(t==='GTIME')return result('log','Prints GTempDouble as GTime to GLog, not the WebAdmin reply device; it is not a reliable match clock.');
  if(['PROFILESCRIPT','START','STOP','RESET'].includes(t))return result(t==='PROFILESCRIPT'?'yes':'syntax','PROFILESCRIPT '+(t==='PROFILESCRIPT'?'<START|STOP|RESET>':t)+' controls script profiling; START allocates a call graph, STOP writes a .uprof file, RESET resets profiling counters. Not a match/progression reset.');
 }
 return result('unresolved','No explicit routing rule for '+handler+' '+command,'Not assessed; no promotion.');
}
function classify(row){
 const [command,context]=row,name=command.split(' ')[0].toLowerCase();
 if(/^get(?:all)?\s/i.test(command))return result('yes','Resolved GET/GETALL property inspection. GET reads the class default; GETALL may contain defaults and active instances. Missing instances are a defined empty result, not a failed route.');
 if(/^set\s/i.test(command))return result('conditional','The exact configuration write was exercised through WebAdmin; ordinary SET progression effects apply.',process);
 if(context.startsWith('Script:')){
  const cls=context.slice(8),g=gameCommands[name];
  if(g){const active=cls===g[0];return result(name==='resetgame'||name==='myforceaddbot'?'noop':name==='dumpzedsquads'?'log':active?'yes':'redirect',(active?'Active implementation: ':'This declaration is not the active body; the same command resolves to ')+g[0]+'. '+g[1],g[2],{implementation:g[0]+'.'+name});}
  if(name==='say'||name==='pause')return result('redirect','Stock WebAdmin intercepts '+name.toUpperCase()+' and performs its own broadcast/pause operation; it does not call this player declaration.');
  if(name==='map')return result('redirect','The native UGameEngine MAP handler consumes this spelling before script dispatch; Engine.AdminBase.Map is not the receiver.','Travel eligibility depends on the selected game/options/packages; does not clear GKilledChild.');
  return result('no','The active KFGameType inheritance chain has no exec of this name. WebAdmin does not dispatch to '+cls+'; player/controller/cheat-manager/admin objects are not traversed.',inactive);
 }
 if(context.startsWith('Native:'))return native(command,context.slice(8));
 if(context==='Native reads'){
  if(name==='mem'||name==='memstat')return native(command,name==='mem'?'UObject::StaticExec':'USystem::Exec');
  return result('yes','Exact read invocation returned a WebAdmin response in the private-server audit.');
 }
 if(row[3]==='Handler inspected')return result('yes','Stock WebAdmin handles '+name.toUpperCase()+' directly; live handler test recorded.');
 return result('unresolved','No explicit rule for this context.','Not assessed; no promotion.');
}
module.exports={classify,labels,gameCommands};
