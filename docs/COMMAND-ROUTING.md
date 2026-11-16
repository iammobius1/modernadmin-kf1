# Stock dedicated WebAdmin command decisions

The [per-entry decision table](COMMAND-DECISIONS.md) answers three questions for
every catalog record: where its spelling goes through WebAdmin, its progression
consequence on that route, and whether it belongs in the operator UI. Historical
execution observations remain in [COMMAND-CATALOG.md](COMMAND-CATALOG.md).

Scope: the inspected Linux KF1 1.0.6.5 executable, stock `KFMod.KFGameType`, stock
WebAdmin, and an administrator with the required permissions. These are 1,378
**records**, including overrides and parser sub-tokens, not 1,378 independently
callable commands. Different game classes, replacement handlers and native
extensions change the dispatch graph. Arguments in parentheses are declarations,
not text to paste into the console.

## The dispatch correction

The previous review correctly distinguished the player console from WebAdmin,
but missed the engine's **GameInfo script dispatch**. It also incorrectly treated
the graph object as necessarily client-only. Those inferences are superseded.

1. `xWebQueryCurrent.CurrentConsole` handles `say <message>`, exact `pause` and
   exact `dump` itself. It rejects `debug` and `debug ...`. GET/SET have additional
   configuration privilege checks. This is handler behavior, not an engine ban.
2. Other commands go through `Level.ConsoleCommand`, whose Actor native calls
   the game engine's Exec with a captured output device.
3. The game engine handles its own tokens, then tries the current level and its
   network/demo drivers, then the active **GameInfo ScriptConsoleExec**.
4. If still unhandled, the engine's remaining SET checks and base-engine route
   run. Base-engine Exec tries USystem, Core StaticExec, cache and other available
   subsystems before its remaining native branches.
5. It does **not** traverse arbitrary PlayerController, CheatManager, AdminBase,
   AdminIni, weapon or input objects. A declaration on one of them is not enough.

On stock KFGameType, script exec lookup follows:

`KFGameType → Invasion → xTeamGame → TeamGame → DeathMatch → UnrealMPGameInfo → GameInfo → Info → Actor`.

The lookup selects the most-derived implementation. For example, the DeathMatch
AddBots declaration cannot be used to bypass KFGameType.AddBots. Conversely,
`Map`, `Say` and `Pause` can work through earlier handlers even though their
cataloged AdminBase/PlayerController bodies are not invoked. Bare `Game` does
not invoke AdminIni.Game; `STAT GAME` is a separate native option.

## GameInfo commands that actually reach script

| Spelling | Active implementation and effect | Progression decision | Operator UI |
| --- | --- | --- | --- |
| `KillZeds` | KFGameType; flags current player stats actors, then kills zeds | Actor restriction; normal fresh map actors clear a one-off flag unless reapplied | Experimental |
| `AddBots <number>` | KFGameType; flags players before spawning; zero still reaches flagging | Actor restriction | Experimental |
| `AddNamedBot <name>` | KFGameType; flags players before parent bot creation | Actor restriction | Experimental |
| `KillBots <number>` | Inherited DeathMatch; zero means all, changes MinPlayers and destroys bot pawns/controllers | No direct flag write in KillBots/KillBot; invokes death/destruction callbacks. Custom callbacks cannot be generally cleared | Experimental |
| `AdminSay <message>` | Inherited GameInfo; clears progress messages, sets their duration and sends a HUD/progress message to players | No direct gameplay eligibility setter in this stock message path | Whitelist-compatible message control; connected-client HUD appearance has not been newly tested |
| `ResetGame` | Inherited TeamGame body is empty | No operation, including no reset of eligibility | Exclude |
| `MyForceAddBot` | KFGameType returns while production `bRODebugMode=False` | No operation under that condition; this conclusion does not authorize enabling debug mode | Exclude |
| `DumpZedSquads <length>` | KFGameType; accepts 0/1/2, helper loads configured monster classes and calls their PreCacheAssets; script Log output | Package/callback-dependent, not a pure inspection command | Experimental; inspect the server log |

Thus the other player/controller cheat methods' body-level warnings do not imply
that submitting those names to **this WebAdmin route** invokes them. This closes
their route question without executing gameplay cheats to see what happens.

## Previously unresolved observations

| Entry | Resolution |
| --- | --- |
| `MEM` | Reaches allocator DumpAllocs. The ANSI allocator prints `Allocation checking disabled` to **GLog**, not the WebAdmin reply. A repeated empty browser reply is expected. |
| `MEMSTAT` | Linux USystem explicitly returns the unavailable message. |
| `PlayerList` | AdminBase receiver is absent from this route. |
| `ListPlayers`, `InfoQuery` | ROPlayer receiver is absent. InfoQuery also has a debug gate, but enabling that gate would not bridge the missing receiver. |
| `GetWeaponStats` | PlayerController receiver is absent; the published base body is empty as well. |
| `GETPING`, `GETLOSS` | Viewport/connection receivers are absent. The server net-driver's SOCKETS branch lists connections; it does not dispatch arbitrary Exec requests to them. |
| `GRAPH` and its options | Engine allocates the graph object even on dedicated servers. Flags/scales can change, but no viewport displays the graph. Reachable does not mean useful. |
| `SHOWEXTENTLINECHECK`, `SHOWLINECHECK`, `SHOWPOINTCHECK`, `SHOWSLOWOVERLAP` | Recognized, but an NM_Standalone check returns before state changes on a dedicated server. |
| `CLOCK` | Toggles GIsClocking; the pinned executable references it only in CLOCK/STAT flag updates. No native timing consumer found; no headless report. |
| `SHIP` | Toggles GShowBuildLabel, not a shipping mode or gameplay privilege. |
| `GTIME` | Prints GTempDouble to GLog; not a reliable match clock or captured WebAdmin reply. |
| `SAVE` | Nested optional suffix when adding a category with `SUPPRESS <category> SAVE`. Not a standalone game-save command. UNSUPPRESS has no equivalent save branch. |
| `APP` | Explicitly unavailable in this Linux build. It is not an arbitrary application-launch API. |
| `GSPYLITE` | Attempts appLaunchURL for GSpyLite.exe; unrelated to server discovery configuration. |
| `CRASH`, `GPF`, `RECURSE`, `EATMEM` | Nested under DEBUG, which stock WebAdmin rejects before dispatch. No fault was induced. |
| `OBJ ISACOUNT`, `OBJ ISARESET` | This build reports TRACK_ISA unavailable, through GLog. |
| `START`, `STOP`, `RESET` in Core | Nested under PROFILESCRIPT; these control profiling, not matches. Bare START belongs to a different native travel handler. |

## What “conditional” now means

It is not a placeholder for “we did not look.” The controlling input is stated:

* **Ordinary SET:** class/property resolution and dispatch must succeed. The
  inspected Core path then writes GKilledChild, including config properties and
  unchanged values. A map change does not clear it; process restart does.
  INI/input-prefix exceptions are separately resolved paths, not a general
  harmless-SET guarantee. The 25 tested templates are Experimental only.
* **POKE:** selected object/property and virtual callback. The branch itself does
  not write GKilledChild, but an arbitrary property/callback can change gameplay
  or eligibility. It is Experimental, not a progression-safe alternative setter.
* **Travel/load/demo/save:** exact URL, game class, packages, options, driver and
  callbacks matter. A normal map reload is not itself a graylist trigger. A custom
  game length, unrecognized code package or reapplying a flag can impose another
  restriction. File creation/playback is also different from ordinary readout.
* **Garbage collection/cache flush:** object/subsystem callbacks run. The local
  dispatcher branch is not a proof for arbitrary loaded extensions.

For unreachable declarations and production no-ops, the WebAdmin consequence is
**no effect from that body**. For exact property reads, it is **no mutation**.
For the three reachable KF bot/zed cheats, it is **stats-actor restriction**.
For ordinary resolved raw SET, it is **process restriction**. Keeping these
separate prevents “no direct write in a body” being presented as safety evidence.

The [complete audit](COMMAND-AUDIT.md) supplies the current product decisions for every row:
whitelist-compatible, Experimental or excluded, with canonical full syntax where applicable.
The console offers 202 compatible and 259 Experimental invocations. Experimental has the
persistent warning and no console confirmation dialog; inclusion does not upgrade historical
runtime evidence or establish progression safety. The table and UI use the same decisions.

## Evidence and verification

These addresses refer to the pinned Linux executable whose identity is recorded
in [the eligibility report](ELIGIBILITY-AND-VAC.md); they are not portable offsets.

| Evidence | Location / observation |
| --- | --- |
| Actor ConsoleCommand calls engine Exec | 0x08260890 / 0x082608c2; engine vtable slot 0x80 |
| Level and GameInfo dispatch | UGameEngine::Exec 0x0812b333–0x0812b3e5 |
| GameInfo field identity | LevelInfo +0x5f4; same field passed to AGameInfo::eventBroadcast at 0x08129f27 and eventGameEnding at 0x0812a8b9 |
| GameInfo virtual slot | AGameInfo vtable 0x08616e80, address point +8, slot 0x5c resolves to UObject::ScriptConsoleExec 0x084560fe |
| Script lookup | ScriptConsoleExec resolves function name on receiver and checks FUNC_Exec bit 0x200 before invocation |
| Connection dispatch | UNetDriver::Exec 0x08319bf6 handles SOCKETS without forwarding other commands to UNetConnection::Exec |
| MEM output sink | Core branch 0x0845d248–0x0845d25c; FMallocAnsi::DumpAllocs 0x080573fe, GLog at 0x0878b7e0 |
| Graph construction | UEngine::Init 0x081152a4–0x08115312; call from UEngine::Exec at 0x08115aab |
| Production collision guards | ULevel::Exec branches starting 0x08162b88 through 0x08162d6b |
| CLOCK / SHIP | Writes to GIsClocking 0x0890d2ac / GShowBuildLabel 0x0878dca0 |
| Private read-only follow-up | Active LevelInfo.Game returned KFGameType; RODebugMode=False; CRACKURL returned parsed fields; informational player/connection commands still returned no new reply; MEM had no browser reply, MEMSTAT returned unavailable |

The follow-up performed twelve fixed informational probes, with namecount reads
between probes to distinguish fresh replies from the shared console buffer.
The private server stayed on its original map with zero players and unchanged
INI SHA-256. No game/server restart, gameplay setting, package, binary, public
instance or LAN state was changed. No cheat, SET, POKE, debug toggle or crash
test was executed. APP/ResetGame/ISARESET were removed from the live probe list
after automatic review rejected them; their conclusions are static only.

## Boundaries that cannot honestly be declared proven

This closes the stock routing questions and supplies explicit product decisions;
it does not prove every transitive effect of arbitrary arguments or custom code.
In particular, KillBots callbacks, selected monster precache implementations and
demo/save subsystem behavior are not end-to-end progression certifications.
Connected-client HUD appearance, populated connection output, actual saved perk
increments and Valve's private enforcement logic have not been newly tested.

GCDKS has a known setter but no established direct consumer in the inspected
scan. That does **not** establish that no external/indirect consumer exists.
Its unresolved downstream meaning does not change the ordinary-SET decision:
the separately traced GKilledChild write is already sufficient to exclude it.
No blanket “VAC cannot ban anyone” or “all custom packages are safe” result
follows from this analysis. See [the eligibility report](ELIGIBILITY-AND-VAC.md)
for the package name/hash checks and distinct client/stat gates.
