# Dedicated-server command progression review

This pass applies the [eligibility findings](ELIGIBILITY-AND-VAC.md) to every one of
the 1,378 catalog entries. Execution and functional lifecycle evidence are unchanged.
There were no server commands, new progression trials, binary changes or flag bypasses.
The [generated catalog](COMMAND-CATALOG.md)
contains the current totals and an assessment for each entry.

## What changed

At this historical progression pass, normal suggestions were reduced to 57 commands.
The subsequent [complete product audit](COMMAND-AUDIT.md) expands the two console categories
while preserving these progression findings. Twenty-five raw SET suggestions were
withdrawn from the whitelist-compatible list: 21 configuration templates and four
seasonal values. They are now available only as Experimental suggestions with the inline
warning. Successful configuration changes do not prove progression safety.
The optional appearance control remains available but explains the restriction both
beside the control and in its session-load confirmation. It still uses the same command;
there is no silent replacement with another mutation path.

The research catalog keeps the commands and their earlier test results. It now filters
progression independently of execution, meaning and operator usefulness. Source details
show the bounded body findings, receiver context and remaining uncertainty.

| Example | Dedicated-server assessment |
| --- | --- |
| GETALL of bUsedCheats | Reads the property; does not set it. A default-only false result is not proof of live player progression. |
| SET KFMod.KFGameType MaxPlayers | Ordinary resolved config SET can reach the Core GKilledChild write. A value unchanged by the write is not exempt. |
| SET of SpecialEventType | Same process restriction; loading the next map does not clear it. |
| KFGameType.KillZeds / AddBots / AddNamedBot | Directly flags each applicable player's stats actor. AddBots flags before its spawning loop, even when the requested count clamps to zero. |
| KFPlayerController.BWEffect / FreeCamera | Writes the receiver's stats flag when that object exists, without a standalone-only guard. The player dispatch path is still required. |
| KFPlayerController.KillAll | Requires authority and a stats object, then writes its flag. This differs from the base PlayerController body. |
| KFPlayerController.FOV / BehindView / team switches | Their direct flag assignments are standalone-only. Do not claim those assignments fire on a dedicated server. Receiver and parent/helper behavior remain separate. |
| KFPlayerController.Mutate | Direct flag assignment is standalone-only; the inherited mutator dispatch still depends on installed code and arguments. |
| KFCheatManager.EnableCheats | Its direct flag assignment is standalone-only. It is not a demonstrated dedicated WebAdmin feature. |
| KFCheatManager.ToggleZeds | Direct assignment plus SaveConfig, not raw Core SET. No direct stats flag write in this body; effective WebAdmin routing and downstream gameplay/progression are not validated. |
| SetName / SetFlash / SetGravity script methods | A method name starting with Set is not the native SET parser. Review the actual body and helpers. |
| Parent AddBots / KillAll implementations | The stock KF override can flag players even when the parent body does not. Base-body findings cannot clear virtual dispatch. |

`areCheatsEnabled()` in KFCheatManager returns true for multiplayer without writing
bUsedCheats. `ReportCheat()` in Engine.CheatManager delegates to a current game profile
when present. Neither helper's name alone proves a dedicated KF progression restriction.
Conversely, no direct flag write in a function is not proof that its callees, callbacks,
loaded packages or custom overrides preserve progression.

## Evidence boundaries

All 434 script records have a corresponding body-fact record. Repeated declarations in
different script states are retained as variants, not silently treated as one body.
Facts include SHA-256 fingerprints of the scan's comment-stripped bodies, call tokens,
assignment targets, direct flag writes, mode/debug/cheat-gate mentions and literal console
dispatches. This is a reproducible bounded scan, with manual conditions for the flag
writers and reviewed dispatch families. It is **not** whole-program abstract interpretation.
Call tokens can include casts, and assignments can target locals. Native declarations
without a body and genuinely empty script functions must not be mistaken for proven
no-ops on every possible receiver.

All 162 native records are assessed in their own dispatcher context. Most use reviewed
families (read, client route, lifecycle, conditional subcommand), not a claim that every
argument branch was independently executed or traced through all native callbacks.
For example, START under a profiler is not START under the game engine; OBJ and STAT
options are not necessarily standalone commands.

The remaining transitive questions are attached to entries rather than erased by a
green badge: selected mutator/package implementations, argument-selected objects,
virtual callbacks, player routing, and client-observed persistent Steam writes. Package
checks and account enforcement are separate axes. No catalog label certifies VAC or
publisher approval. Custom game length can reapply stats-actor restrictions after map
travel; map travel is never advertised as a reset for GKilledChild.

## Additional native branch checks

These observations use the previously pinned Linux executable and local disassembly;
the repository contains factual conclusions only.

| Token | Branch finding |
| --- | --- |
| HIDECLASSES | GETALL output option at 0x0845d659; suppresses class-default rows, not a class mutation operation. |
| GSPYLITE | Calls appLaunchURL with GSpyLite.exe at 0x0812aa1b. Legacy application launch, not server uplink control. |
| OBJ MARK | Sets object bookkeeping bit 0x08000000 at 0x0845e2eb; this is a different flag from either progression mechanism. |
| OBJ MARKCHECK | Iterates and logs unmarked objects at 0x0845e330-0x0845e3fa; no setter in this branch. |
| OBJ ISARESET | Logs that TRACK_ISA is not defined in this build, then returns (0x0845ed7d-0x0845eda5). No reset occurs. |
| OBJ GARBAGE | Calls CollectGarbage at 0x0845e26b. Collection/destruction callbacks and pauses make this unsuitable as a routine read. |
| POKE | Resolves a specific object/property, invokes property import and an object virtual callback at 0x0845e1b1 / 0x0845e1c9. No direct GKilledChild assignment in the enclosing branch; target/callback effects remain conditional. Not promoted as a SET replacement. |

## Maintaining the assessment

Normal development still requires only Node.js. Builds consume the checked-in factual
metadata and do not need the game installation, binaries, Python or source download.
The optional research exporter accepts the private script-audit JSON from the reference
scan, produces only factual body metadata, and must never be pointed at server captures:

```sh
node tools/audit-command-bodies.cjs /local/research/script-audit-private.json
node tools/command-reference.cjs
npm test
npm run build
```

The later [routing review](COMMAND-ROUTING.md) resolves the active GameInfo dispatch
and gives a [route-specific answer for every record](COMMAND-DECISIONS.md). Body
facts below remain evidence about declarations, not proof that WebAdmin invokes
them. In particular, three KFGameType flag writers are reachable; the three
KFPlayerController flag-writing bodies are not reached by this stock route.

`src/command-progression.js` holds the reviewed interpretation. `command-routing.js`
adds route and current operator decisions. `command-evidence.js`
retains execution/use decisions. New direct flag writers fail classification until their
conditions are reviewed; new unrecognized entries default to unresolved. Neither a new
source declaration nor successful response automatically promotes a suggestion.
