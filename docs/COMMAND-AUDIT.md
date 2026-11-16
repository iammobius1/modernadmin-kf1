# Complete console disposition audit

The previous curation left useful commands out because their operator purpose had not
been written down. That was not evidence they were unsuitable. This pass replaces that
fallback with decisions for all 1,378 records and expands the actual console suggestions
from 57/44 to **202 whitelist-compatible / 259 Experimental** complete invocations.
The counts differ from catalog-record counts because inherited declarations, native
aliases and parser fragments often resolve to one invocation.

[Every row and its evidence](COMMAND-DECISIONS.md) and
[every offered command and description](COMMAND-CATALOG.md) are generated from the same
model used by the UI. Missing decisions fail the build. The UI now also offers a
27-command Server administration subset of Whitelist-compatible. The catalog and query
builder remain repository references only. Console suggestions use complete canonical
invocations; selecting one never executes it. A bare family such as OBJ is not a suggestion.

## What was actually examined

- All 712 property-read records: declaring class/type/line, inheritance and lexical
  reference sites in the supplied script corpus. KF game/replication/player implementations,
  base-class rules, level properties and the WebAdmin spectator were reviewed by subsystem.
- All 434 script declaration records: the prior body fingerprints and dispatch reconstruction
  establish whether the active GameInfo can receive the name. Player declarations do not
  acquire a route merely because their name resembles an admin command.
- All 162 native parser tokens and nine earlier native-read records: receiver, enclosing
  syntax, reply versus server-log output, dedicated guard and canonical operation.
- Additional native tracing for SaveGame, cache diagnostics, object diagnostics, no-viewport
  travel, demo playback/export and timing globals. Addresses below refer only to the pinned
  Linux binary, SHA-256 recorded in command-data.js.

The property export contains factual locations, not game source or live values. Its
reference-site list is lexical: a same-named field on another class can appear, and
function labels are navigation aids. It is not automatic proof of an active writer.
The curated interpretation is separate in command-disposition.js. This audit uses
static evidence plus the previously recorded live probes; it does not relabel static
findings as new runtime tests. No real server command, package change or deployment
was performed during this pass.

## Promotions with a concrete server purpose

| Operation | Useful purpose and evidence | Category / limits |
| --- | --- | --- |
| KF game length, custom-length flag, spawning gate, population, cash rules, wave/trader/boss and zed-time fields | Read the fields used by KFGameType.InitGame, Timer, SetupWave, AddSquad and Tick. Inspect why the hosted match behaves as it does. | Compatible; class defaults and active objects remain distinct. Reading bCustomGameLength does not clear it. |
| Player Score, Ping, health, kills, deaths, readiness, selected perk level | KFPlayerReplicationInfo.Reset initializes Score from StartingCash; rewards modify it. Timer samples pawn health and stores Min(int(0.25 * GETPING),255). | Compatible; Score is cash, Ping is quarter-scaled and sampled. An empty server's defaults are not player measurements. |
| Existing stats actors' bUsedCheats | Inspect the actor flag directly rather than infer it from VAC configuration. | Compatible read only; false does not inspect the process sentinel, package status or saved progression. |
| WebAdmin NextMsg, LastMsg, ReceivedMsgMax, bClientMessages, bTeamMessages | UTServerAdminSpectator.AddMessage wraps a ring buffer; ClientMessage/TeamMessage check the switches. Useful when console/chat messages disappear. | Compatible; not a message-total counter or a real-player query. |
| AdminSay | Active Engine.GameInfo method clears progress messages, sets a six-second duration and sends HUD/progress text to player controllers. | Compatible stock message path; client rendering has not been newly tested. Distinct from SAY chat. |
| NAMECOUNT | Engine returns FName::GetMaxNames through the captured reply. Diagnose name-table growth across a long-running server session. | Compatible read, previously observed. Not player count. |
| CRACKURL &lt;url&gt; | UEngine::Exec at 0x081163a3 constructs/prints an FURL without Browse/travel. Private read probe already confirmed the reply. | Compatible. Useful for inspecting game/map URL options. |
| DUMPCACHE | FMemCache::Exec enumerates blocks and their size/state, sending Logf to its supplied output device at 0x0840a9cd. | Experimental diagnostic. Potentially large/truncated output; no automatic polling. |
| texstats | UEngine::Exec enumerates loaded textures, prints bytes/dimensions/mips and total through the reply at 0x081162f3/0x08116339. | Experimental server allocation diagnostic, not GPU usage. |
| OBJ REFS / REFMAP / DEPENDENCIES / DUMP | Core parses class/name/package selectors and reports retained references, package dependencies or object properties. | Experimental. Exact syntax is supplied; traversal/output costs and possible secret disclosure are described. Not whitelist hash validation. |
| OBJ MARK / MARKCHECK | Core marks object bookkeeping bit 0x08000000, then logs objects absent from that baseline. | Experimental leak diagnostic. Results are in the server log, not the browser reply. |
| DUMPNATIVES | Core emits native-slot information to GLog. | Experimental addon/engine diagnostic; inspect the server log. Lack of browser output is not a reason to discard an otherwise useful operation. |
| DumpZedSquads &lt;length&gt; | Active KFGameType exec accepts 0/1/2 for short/normal/long, logs compositions, and calls a helper that loads monster classes/precache assets. No custom-length branch exists. | Experimental, not a passive read. Custom packages and precache callbacks matter. |
| MAP / OPEN | With no client viewport, UGameEngine takes its Browse branch: MAP/START construct an absolute FURL at 0x08129cf5; OPEN constructs a relative FURL at 0x081299e7. | Experimental disruptive map loading, not interchangeable with normal SERVERTRAVEL. START aliases MAP. |
| EXIT | EXIT and QUIT share the engine shutdown branch at 0x0812a6b5. Stopping a dedicated process is a real headless use. | Experimental; WebAdmin disappears and cannot restart itself. Recovery requires SSH/service control. No confirmation dialog, as requested. |
| SAVEGAME &lt;slot&gt; | Numeric argument reaches UGameEngine::SaveGame at 0x08144fcc and UObject::SavePackage at 0x0814544b. | Experimental legacy level serialization. Not advertised as a validated KF multiplayer backup/restore system. |
| POKE &lt;class&gt; &lt;object&gt; &lt;property&gt; &lt;value&gt; | Core resolves three selectors, imports the property and invokes the object's virtual callback at 0x0845e1c9. | Experimental targeted object edit; no blanket progression clearance or substitution for safe config handlers. |

Existing SET, bot/zed, demo-recording, server-travel, logging, profiling, cache-flush
and garbage-collection suggestions remain Experimental. No cheat bypass is supplied.
Additional inherited server-policy/replication fields are explicitly described as
stored diagnostic state, not proof that KF uses every inherited rule in its active state.

## Exclusions that have a specific reason

| Excluded group | Evidence and practical consequence |
| --- | --- |
| PlayerController, CheatManager, AdminBase, AdminIni, weapon/input exec methods absent from the active GameInfo chain | Engine calls the active GameInfo ScriptConsoleExec at 0x0812b3e5. It does not enumerate these other receivers. Methods such as ToggleZeds, KillAll, PlayerList and player-side movement commands therefore cannot be made effective just by listing them in WebAdmin. Earlier native or WebAdmin interception is handled separately for SAY, PAUSE and MAP. |
| UViewport/UClient/UInput/UNetConnection parser tokens | These receivers are absent from the dedicated Level.ConsoleCommand traversal. UNetDriver SOCKETS does not forward arbitrary Exec calls to each connection. GETPING/GETLOSS are not usable shortcuts here; replicated player diagnostics are available instead. |
| ResetGame / MyForceAddBot | The inherited stock TeamGame.ResetGame body is empty. MyForceAddBot returns with production bRODebugMode=False. Neither is an effective production match-reset/bot operation. |
| STAT, GRAPH and render emulation | GRAPH's object is allocated even headlessly, but its graph/display state has no viewport. STAT FPS is not a captured server-FPS response. Render emulation changes rendering capabilities, not server simulation. |
| DEMOPLAY / DEMODUMP | Playback reaches Client.Viewports[0] at 0x08162352–0x08162383; movie export reaches it at 0x08162a2d–0x08162a5e. These are viewport workflows, unlike DEMOREC. They were not executed to provoke failure. |
| CLOCK | GIsClocking has only four code references in the pinned executable: toggle read/write at 0x08115b3a/0x08115b47 and STAT-derived writes at 0x08116028/0x08116034. No native measurement consumer was found. There is no headless timing report to offer; PROFILESCRIPT produces a real profiling artifact. |
| GTIME | Only native code reference to GTempDouble is the GLog output at 0x08460443. It is not a maintained match clock or verified profiling result. |
| MEM, MEMSTAT, APP, OBJ ISACOUNT/ISARESET | MEM's ANSI allocator logs allocation checking disabled. MEMSTAT/APP are explicitly unavailable; TRACK_ISA is not compiled in. A recognized token cannot produce the missing measurement. |
| Collision SHOW diagnostics | ULevel checks NM_Standalone and returns before changing these diagnostic flags on a dedicated server. |
| GSPYLITE, SOUND_REBOOT, SHIP | Respectively launches a legacy desktop executable, resets a local audio subsystem, or toggles a build-label display. None controls Steam discovery, player audio or a server shipping/eligibility mode. |
| DISCONNECT, RECONNECT, CANCEL | Upstream client connection/browse lifecycle, not player moderation or a hosted-match reset. CANCEL targets PendingLevel rather than canceling Level.NextURL server travel. Explicit server/map controls are provided. |
| RELAUNCH | Launches a legacy executable command rather than preserving the current dedicated service/container environment. Not a reliable recovery operation. EXIT is included; service startup remains external. |
| DEBUG fault commands | Stock WebAdmin rejects DEBUG before dispatch. No crash, recursive fault or memory-exhaustion test was run. |
| OBJ CLASSES / LINKERS / VFHASH | CLASSES/LINKERS caused observed shared-log slowdown. VFHASH prints 256 buckets for every UState without target filtering; the 1,000-character Actor console bridge cannot return the complete inventory. Targeted OBJ queries and the bundled class list provide usable alternatives. |
| Inherited WebAdmin spectator movement/camera/input/AI/network fields | MessagingSpectator.PostBeginPlay sets bIsPlayer=False and uses NotPlaying. GETALL against this helper does not inspect connected players. The genuinely useful message-ring fields are now included. |
| Spectator bVoiceMessages / bLocalizedMessages | The corresponding ClientVoiceMessage and ReceiveLocalizedMessage bodies are empty. The declared switches cannot enable those messages. |
| KF SquadsToSpawn, LastWaveStartTime, StoredRadius/StoredHeight and abandoned spotted-zed flags | Declaration-only remnants in the supplied KF implementation, not maintained match observations. WaveStartSpawnPeriod survives in old settings/help but CalcNextSquadSpawnTime uses other inputs. |
| Legacy PRI inventory/class/UT weapon-goal counters and level renderer/menu fields | These do not provide authoritative KF inventory/trader state or inspect remote client rendering. The per-entry table identifies the declaring subsystem and the relevant replacement metric. A PRI CashThrowAmount is not the same member as KFPlayerController.CashThrowAmount. |

Some exclusions are **product limitations**, such as unusably large output or a relaunch
that cannot preserve the service contract. They are not claims that the native code can
never execute or that a custom research tool could never use it. Other exclusions are
actual receiver/guard failures. Those distinctions are retained in every decision.

## Boundaries retained

Experimental is a category for useful headless operations with broader effects or weaker
end-to-end evidence; it is not a synonym for graylisted. The inline warning remains visible
while it is active. Exact actor/process restriction findings are retained separately.

This resolves the bounded catalog's product decisions. Arbitrary class/property values,
replacement packages, native modules, connected-client presentation and external enforcement
cannot be universally certified by reading a dispatcher. No unsafe operation was executed
to manufacture a runtime verification label. The UI tests check routing of selections and
HTTP payloads against synthetic fixtures, not game eligibility.
