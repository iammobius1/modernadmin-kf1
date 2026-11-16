# KF1 progression eligibility and VAC boundaries

Research date: 2026-11-11. Static binary inspection, local file hashing and
published documentation only. No game execution, server connection, eligibility
bypass, package installation or VAC experiment was performed for this research.
Proprietary binaries, source copies and disassembly remain outside this repository.

This report distinguishes the game's progression checks, formal package approval,
and Valve enforcement. Passing one does not certify the others.

Project development and operational guidance target dedicated servers and their
remote clients only. Listen-host comparisons below are historical mechanism
context, not a supported development or testing target.

## Dedicated-server examples and client checks

A package is a file of game code/assets, such as `KFMAPVOTE.U`. A package hash is
a fingerprint of that exact file. Each process checks the code packages it has
loaded; it does not hash all code running on the other machine.

| Concrete example | What gets checked and what follows |
| --- | --- |
| A new server-only wave scheduler, `MyWaveScheduler.u`, using existing client-visible classes/assets | The dedicated server sees an unknown code package and can log a package warning. The unmodified client does not load that file or inherit the server's read-only global. A warning alone does not block remote stats; the mod's behavior and remaining stats gates still matter. |
| The same scheduler requires clients to download and load a new game-code package | Clients now classify that package too. This changes the compatibility analysis even if the server-side feature looks identical. In this build an unknown-package classification alone is still not a universal write-block verdict. |
| An unchanged release matching the embedded `KFMAPVOTE.U` name/hash row | The package is recognized by that allow entry. This does not remove cheat-flag or native-sentinel restrictions caused elsewhere. |
| Recompile that voting package with one fix and keep its filename | Its contents/hash can change, so the original row no longer recognizes it. The filename is not an approval credential. |
| Edit a server INI or ModernAdmin HTML/CSS | That edit does not rebuild a `.u` package. A setting or command can nevertheless trigger a separate progression restriction. |

The server's native sentinel is also local. If set in the dedicated process, it
blocks stock server stat mutation/replication paths; it is not sent to clients as
the client's own `GKilledChild` value.

**There are client checks beyond `bUsedCheats` and `GKilledChild`.** Their purpose
must be distinguished from independent verification of gameplay:

| Check / behavior | Concrete implication |
| --- | --- |
| Initialized stats actor and client passed-check flag | An ordinary stat flush can be skipped even if both cheat restrictions are clear. |
| Fixed stock stat fields and locally selected Steam stat names | The server's ordinary replicated healing field is submitted as the known healing stat; arbitrary new counters are not automatically understood by stock clients. |
| Changed-value comparison | A repeated healing total is not resubmitted by that `PostNetReceive` branch. The comparison is inequality, not a positive-delta or maximum-rate check. |
| Native perk thresholds and normal level ceiling | Client perk calculations use local requirement tables and the normal 0-6 level range. More reported healing does not add a stock level 7. |
| Achievement message routing | A receiving player controller and statistics actor must exist. The native notification path reaches the client flush guards; it does not independently verify the achievement's gameplay narrative. |
| Steam interface/schema/storage | Stat identifiers and types must be valid; Steam storage can reject constrained or stale values. Exact private KF1 backend constraints were not established. |

The native checks for all seven perks were inspected in Windows `ROEngine.dll`
(`0x10016220` through the Demolitions routine at `0x10016a20`). They consult
`PassedSecurityCheck`, have a debug-override branch, and otherwise compare
reported totals against local thresholds. Their level-update helper at
`0x100161a0` raises the available level and invokes notification/callback logic.
They do not cap or rewrite the incoming healing/damage/kill totals before the
subsequent stat flush. ROEngine SHA-256:
`47833298e92b82501602498b85682ce048d17f82d94b7a70c768360a19a650c7`.

For example, the reviewed healing flow receives a new total, recalculates Medic
availability, and passes that total to the Steam integer-stat wrapper. No
comparison with observed healing events, elapsed match time or a maximum healing
rate was found in that chain. The integer/float flush routines forward values;
the average-stat routine computes differences against saved values. No gameplay
plausibility check was found in those wrappers.

This supports trusting server-supplied progression totals, not the stronger claim
that a stock client accepts every possible server message or implements arbitrary
new gameplay. Protocol/package compatibility, client simulation, visuals and
fixed schemas are separate engineering constraints and were not exhaustively
reverse-engineered here. Steam's documented validation/storage rules also remain
applicable. [Steam stat and achievement API](https://partner.steamgames.com/doc/api/ISteamUserStats).

## Findings

- KF1 trusts the server to supply gameplay statistics, achievement notifications
  and the replicated `bUsedCheats` flag. The inspected client write path does not
  independently establish that stock round rules produced those values.
- A compatible server implementation that never raises `bUsedCheats` can avoid
  that particular restriction. Other client state, valid Steam identifiers,
  achievement-specific logic and Steam acceptance still matter. Custom long
  rounds could therefore produce ordinary progression in principle; this is a
  trust-model conclusion, not a tested implementation or formal approval.
- Package recognition is performed locally against embedded path/MD5 tables.
  There is no remote Tripwire package-approval request in the traced path.
- Package classification and write permission are different. In both inspected
  builds `CheckMD5s` returns success even when it sets read-only mode. Initialization
  order determines whether the client passed-check flag nevertheless stays false.
- `GKilledChild` is a separate process-global restriction. Its blocking value is
  `0x23319412`, written by a native fallback SET path and preserved across map
  reset. It is not the per-player `bUsedCheats` flag or a VAC/account ban.
- A server-only reimplementation is not inherently a client VAC detection.
  Neither the binary analysis nor public Valve documentation provides a universal
  no-ban guarantee for arbitrary server behavior.

## Inspected artifacts and reproducibility

| Artifact | SHA-256 |
| --- | --- |
| Linux dedicated `ucc-bin-real` | `1ddb2110e71400137dc4fc527af94458556b08c0649f5ba65307f95811484756` |
| Windows client `Engine.dll` | `1a9ca693f1810f5bdb57d618ea0a6abe75c370cf19fdebb03ed292304eb636af` |
| Windows client `Core.dll` | `570c6edc97a61d3f8ae8096e30b1ec8860d1239d05f4f532e65965cd1660953c` |

The copied Engine.dll was hash-compared with the owner's installed client and
matched. Linux symbols, Windows exports/imports, function bodies, data references
and vtable entries were cross-checked. Addresses below are static virtual
addresses for these artifacts, not portable runtime addresses or patch recipes.
The community script mirror supplements native inspection; it is not proof that
all installed packages were built from exactly that source revision.

The full factual [package table export](reference/kf1-package-tables.json) records
both artifact hashes and ordered entries. Both platforms' decoded tables were
compared in full. All digests have 32 lowercase hexadecimal characters. Of the
127 allow entries, 33 had corresponding files in the local client's System
folder: all 33 matched their expected MD5; 94 were absent. This was a table-driven
comparison, not a claim that the entire installation is certified.

## What whitelist, greylist and blacklist mean

| Term | Meaning | Not equivalent to |
| --- | --- | --- |
| Formally whitelisted | A specific release approved by Tripwire, supported by an approval record. | All similarly named builds or all configurations. |
| Embedded allow-table match | Loaded package pathname and contents match a native table entry. | A complete progression verdict or VAC certification. |
| Progression-compatible | Ordinary progression works for the specified deployment and client conditions. | Formal publisher approval. |
| Greylisted | Perks may remain usable while new progression is restricted. | An account ban. |
| Historical blacklisting | Broader disabling of the perk system in older KF versions. | VAC, a WebAdmin ban or a master-server ban. |

Tripwire moved non-whitelisted mutators to greylisting in October 2012, then
removed the map whitelist in update 1043. Ordinary custom maps no longer require
that approval step; code packages or restricting behavior loaded by a map still
need separate analysis. [Official historical announcements](https://store.steampowered.com/news/posts/?appids=35480,35460,1200,35450,1250,1256,1257,35417,35419,35425,35429,210931,210932,210933&enddate=1353368333&feed=steam_community_announcements),
[1043 announcement](https://store.steampowered.com/news/app/1250/view/2918851646648830122).

Community author documentation reports that post-1064 server-only dedicated mods
usually preserve remote players' progression, while listen hosts and clients
loading unapproved code may be greylisted. It recommends a client restart after
restricted play. That is useful experience, but the native conditions below are
more precise than a universal filename rule or universal restart requirement.
[LazyKFWiki](https://github.com/InsultingPros/LazyKFWiki/blob/main/docs/Random/Whitelist.md).

## Local package classifier

`CheckMD5s`: Linux `0x083daac0`; Windows `0x103c4950`.

1. Enumerate currently loaded package linkers, not every installed file.
2. Test the linker's `LinksToCode()` method. Non-code-bearing linkers do not enter
   these code-package checks. The Linux vtable slot was resolved to the named
   linker method, rather than guessed from its offset.
3. Normalize and uppercase the pathname. Cached package names are resolved using
   local INI mapping; an unresolved cache-name branch skips the package.
4. Search the read-only table first. A matching pathname and MD5 marks the
   aggregate mode read-only and skips the allow-table lookup for that package.
5. Otherwise search the allow table. A matching pathname with the expected MD5
   is recognized. An unknown package or mismatching contents marks the aggregate
   mode read-only and emits a security-check diagnostic.
6. Store `bReadOnlyMode` separately, then return `1` on the normal return path in
   both inspected binaries, including the failure-to-recognize branch.

The hash is MD5 of the file contents, rendered as lowercase hexadecimal. Names
use ordered substring matching against the normalized pathname, not an exact
basename comparison. Within each table, the first matching pathname determines
which hash is checked; a mismatch does not continue to later same-name entries.
A read-only-table name/hash mismatch can proceed to the allow table.

| Table | Populated rows | Unique path patterns | Linux / Windows location |
| --- | ---: | ---: | --- |
| Allow | 127 | 126 | `0x0878b260` / `0x1074aaa0` |
| Read-only | 16 | 16 | `0x0878b660` / `0x1074ae98` |

The rows are identical between platforms. They include stock script packages,
particular community releases and two code-bearing map filenames. They are not
127 third-party approvals, GUIDs, server identities, download URLs, VAC
signatures, signatures over source code, or general categories of permitted
features.

Examples from the actual entries:

| Entry | Table | Interpretation |
| --- | --- | --- |
| `CORE.U`, `ENGINE.U`, `KFMOD.U`, `ROENGINE.U` | Allow | Exact stock package contents are recognized too. |
| `KFMAPVOTE.U`, `KFMAPVOTEV2.U` | Allow | Those particular file versions; not every map-voting implementation. |
| `MUTMUSICFIX.U`, `KFSTATSX.U`, `KFSHARECASH.U` | Allow | Specific releases, not permission for any future bug fix or stats addon. |
| `KFMUTATORS.U`, `KFBOTS.U`, `KFMAXPLAYERS.U`, `TRADERMANAGER.U` | Read-only | Deliberately recognized read-only versions. Unknown versions also fall through to restricted classification unless another allow match applies. |
| `KF-DUKE3DE1M01V004.ROM`, `KF-DOOM2MAP01WAVE.ROM` | Allow | A map can contain code and consequently appear in this table. |
| `SUPERZOMBIEMUT.U` | Allow, twice | Different hashes; the later row is shadowed by first-name-match behavior. Preserve ordering when interpreting the export. |

`CWPMUT.U` uniquely lacks the leading slash found in the other allow patterns;
its pattern was preserved verbatim. The export is evidence about what this build
recognizes, not a substitute for historical approval records.

For an addon, rebuilding the same source can change the file hash. Dependencies
must be assessed independently. A server-only package is checked in the server
process; a client-loaded package is also subject to that client's state and
checks. Renaming a new package after a listed one does not make its contents match.

## How classification reaches progression

The main native state is process-local, with a separate instance in each server
and client:

| State | Windows address | Purpose |
| --- | --- | --- |
| `bPassedSecurityCheckClient` | `0x10779d90` | Gate used by client stat and achievement writes. |
| `bPassedSecurityCheckServer` | `0x10779d94` | Server-side stats initialization/mutation paths. |
| `bReadOnlyMode` | `0x10779da4` | Classifier result; permits read/init paths and affects client initialization. |
| `GKilledChild` | Core `0x1026a6fc` | Separate native sentinel, imported into Engine. |

`PassedSecurityCheck()` ORs the client and server passed flags. Its true result
alone does not establish that a particular player's Steam writes are enabled.

The traced client `GetStatsAndAchievements` initialization at `0x103c5150` is
semantically:

```text
If not already read-only,
   and client passed flag is still false,
   and the native sentinel is not blocking:
    client passed flag = CheckMD5s()
Continue requesting stats, subject to the remaining initialization checks.
```

Consequently these states differ:

| Ordering / state | Consequence in the inspected path |
| --- | --- |
| Client enters initialization with both read-only and client passed false; its package check finds unknown code | Checker sets read-only but returns 1, so client passed becomes true. Read-only alone does not block the later flush functions. |
| Another initialization path has already set read-only while client passed remains false | Client skips the checker/assignment. Reads can still work, but writes requiring client passed remain blocked. |
| Client passed is already true when a later check sets read-only | No direct read-only test in the reviewed flush functions revokes that passed state. Other restrictions can still block writes. |

Server `Initialize` and the Steam policy callback also invoke the local checker
and assign its result to the **server** passed flag. A listen host shares one
process's read-only state between server initialization and its local player's
stats initialization. This provides a concrete ordering that can leave the host
read-only without client write permission. A dedicated server and a remote
client do not share those globals.

This explains why a dedicated-server security-check warning is insufficient to
predict a remote player's progression. It also prevents claiming that every
unrecognized client package necessarily blocks writes through this one flag in
this exact build. Actual loaded dependencies, initialization order, script
behavior and other gates still matter. These are static conditional results;
no changed-client-package progression trial was performed.

### Actual client write guards

The inspected native layout maps `bInitialized` to bit 0 at actor offset `0x360`.
`bUsedCheats` is bit 0 at `0x388`; the adjacent reset/debug flags occupy bits 1
and 2. Script declarations, adjacent pointer/array fields and native flag uses
were cross-checked. This replaces the earlier report's unresolved object-bit
interpretation.

| Client path | Eligibility conditions before the Steam wrapper |
| --- | --- |
| `FlushStatToSteamInt`, Float, Average | Initialized stats actor, client passed flag true, `bUsedCheats` false, `GKilledChild != 0x23319412`. |
| `FlushStatsToSteamDatabase` | Client passed flag true, `bUsedCheats` false, sentinel not blocking. |
| Native `FlushAchievementToSteam` | Client passed flag true, `bUsedCheats` false, sentinel not blocking. |

The wrappers obtain `SteamUserStats` and call its stat, achievement and storage
methods. They do not add a package-read-only or stock-round-rules check. The
Steam interface must exist and its own requests must succeed; the game's checks
are not proof of backend acceptance. [Steam stats API](https://partner.steamgames.com/doc/api/ISteamUserStats).

### Server authority and achievement messages

Server gameplay updates statistics and replicates them to the owning client.
The client's `PostNetReceive` paths flush changed values through the native guards.
The server also sends the stock achievement notification `SA N=...` over its game
connection. `ULevel::NotifyReceivedText` parses it and invokes the stats actor's
native achievement setter; in client mode that calls `FlushAchievementToSteam`.
The Windows stats vtable entries for those two methods were resolved directly.

There is no independent reconstruction of kills, round duration or server code
provenance in this reviewed notification-to-Steam chain. A compatible server can
therefore affect the values and claims the client considers authoritative.
Withholding `bUsedCheats` removes that gate if the client's actor has not already
been flagged. It does not clear an already true flag merely by sending nothing,
guarantee every achievement's conditions, or negate other local restrictions.

For custom long rounds, ordinary stat accumulation and particular map/length
completion achievements are separate questions. Stock achievement-selection
logic may still require a particular length or completion condition. A different
server implementation controls its own decisions to send those notifications;
passing client gates would not establish that stock rules were followed.

Source references: [stats actor declaration/replication](https://github.com/InsultingPros/KillingFloor/blob/main/Engine/Classes/SteamStatsAndAchievementsBase.uc),
[KF stats implementation](https://github.com/InsultingPros/KillingFloor/blob/main/ROEngine/Classes/KFSteamStatsAndAchievements.uc).

## Cheat flag and native sentinel lifetimes

### Per-player `bUsedCheats`

This is an ordinary authority-replicated boolean on the player's statistics
actor, not a persistent Steam account field. Stock `GameInfo.PostLogin` creates
the actor and `Logout` destroys it. Fresh stock actors default to false.
Normal stock map travel therefore replaces the actor and ends a one-off
KillZeds restriction, unless a feature reapplies it. Death, respawn and the next
wave do not themselves provide that reset. No claim is made that skipped writes
are recovered. [GameInfo lifecycle](https://github.com/InsultingPros/KillingFloor/blob/main/Engine/Classes/GameInfo.uc).

| Script path | Restriction found |
| --- | --- |
| `KFGameType.KillZeds`, `AddBots`, `AddNamedBot` | Set applicable players' cheat flags. |
| Custom game length | Sets `bCustomGameLength`; updates OR it into existing flags and new-player setup applies it too. Returning to normal length does not clear an existing true flag. |
| `KFCheatManager.EnableCheats` | Flags the local stats actor in standalone. |
| Controller `BWEffect`, `FreeCamera` | Flag an existing stats actor; these assignments lack a standalone-only guard. |
| Controller `KillAll` | Flags the stats actor on the authority path. |
| Controller `FOV`, `Mutate`, `ToggleBehindView`, `SwitchTeam`, `ChangeTeam` | These particular assignments are standalone-only. |
| Controller `BehindView` | Also requires enabling behind-view. |

The `RMode2` block is commented out. Command routing and object existence still
matter: a token accepted by WebAdmin does not prove a player-controller function
ran. These writes are progression restrictions, not VAC bans.
[KFGameType](https://github.com/InsultingPros/KillingFloor/blob/main/KFMod/Classes/KFGameType.uc),
[KFPlayerController](https://github.com/InsultingPros/KillingFloor/blob/main/KFMod/Classes/KFPlayerController.uc),
[KFCheatManager](https://github.com/InsultingPros/KillingFloor/blob/main/KFMod/Classes/KFCheatManager.uc).

### Process-global `GKilledChild`

The concrete blocking value is `0x23319412`. The Linux global is at `0x089c8d04`;
the Windows Core export is at `0x1026a6fc`. A successful fallback
`UObject::StaticExec` SET operation conditionally writes this value after applying
the property. Its target-prefix handling distinguishes special INI/input paths;
it is not correct to describe every SET command as triggering it. The write was
identified in both Linux and Windows Core, including Windows `0x10151667`.

Further dedicated-server dispatch tracing narrows that description: an ordinary
`SET ClassName PropertyName Value` reaching this handler, with a resolved class
and property and an ordinary class-name prefix, calls `GlobalSetProperty` and
then sets the sentinel. A missing class/property does not reach the write. The
handler does not exempt a property merely because it has the config flag. Its
prefix exception is a character test intended for INI/input-style targets, not
a semantic assessment of whether the changed property affects gameplay.

The dedicated engine can pass permitted config SET commands from
`UGameEngine::Exec` to `UEngine::Exec`, which calls `UObject::StaticExec`.
`USystem::Exec`, checked earlier on that route, handles system commands and has
no SET handler. Ordinary raw config SET therefore can reach the sentinel write.
An earlier command handler could consume a command before this path, so routing
still matters. This corrects the previous report's overly broad uncertainty
about whether configuration SET could reach it.

Its observed logical role is a sticky process-wide progression restriction after
generic property editing. Interpreting it as an anti-tampering/cheat latch is an
inference from the write and read sites; no developer explanation for the unusual
name was found. It is not an OS child-process status. Editing an INI while the
server is stopped, or directly assigning a property in script, does not execute
this console handler, although either can have other eligibility consequences.

A concrete comparison, assuming the standard `[Engine.Engine]`
`GameEngine=Engine.GameEngine` mapping:

```text
SET Engine.GameEngine CacheSizeMegs 32
SET ini:Engine.Engine.GameEngine CacheSizeMegs 32
```

Both resolve to the same class/property. The first uses an ordinary class-name
prefix and reaches the sentinel write. The second uses the handler's `ini:`
exception and does not perform that write. `ini:Section.Key` resolves the class
name stored at that INI key; it is not simply a prefix to attach to any class
name. This was established through `StaticFindObject` -> `ResolveName` and the
SET prefix branch, and checked against the installed stock Default.ini mapping.
Neither command was executed. "Safe" here means avoids this particular sentinel
write; it does not certify arbitrary settings or clear an already-set sentinel.

Linux player-controller tick code explicitly preserves the blocking value. It
clears other unexpected nonzero values while logging a memory-corruption warning.
The game therefore does not repair this particular value on the next tick.
Native stats initialization, replication/mutation and client write gates consult
it. Its effect belongs to the process where it is set, not a global Steam record.

`SteamOnMapChange` resets the native passed/read-only/cache flags but does not
clear this sentinel. Restarting the affected game/server process recreates its
initial global state; a server restart does not restart a client's process.
This is why it matters when asking whether *every* restriction clears on map
travel. It was not evidence that KillZeds itself sets a permanent restriction.

`GCDKS` is a different global written by an earlier `UGameEngine::Exec` non-config
SET path. Direct-reference scans found two writes and no reads in the inspected
Linux executable; Windows Engine has two corresponding imported-global writes,
and the inspected Windows Core has no direct references to its own GCDKS export.
Thus no connection from GCDKS to the progression guards was found. This does not
exclude an indirect consumer or another module. Avoiding a GCDKS write is not
proof of avoiding the separate GKilledChild write further along dispatch.
The 21 previously validated WebAdmin config writes establish setting behavior
and persistence only, not progression safety. No running server flag was read
or changed during this static follow-up.

| Restriction/state | Reset boundary |
| --- | --- |
| One-off `bUsedCheats` | Fresh stock stats actor; reapplication can immediately flag it again. |
| Passed/read-only package state | Native map reset, followed by checks that can reproduce the restriction. |
| `GKilledChild` blocking sentinel | Not cleared by the inspected map reset; process restart resets initial state. |
| Saved Steam stats / account sanctions | External persistent state, not these local flags. |

## External services and VAC

The inspected package classifier hashes local files and compares local tables.
Steam still supplies authentication/policy and stats services. Those contacts do
not amount to a Tripwire service approving each package, command or round.
`SteamPolicyUpdatedCallback` triggers a local check; its name does not mean the
package decision is downloaded from Steam.

Legacy `OldCheckMap`, `CheckMap` and endpoint/request data remain in the binary.
No direct relative calls or absolute function-pointer references to those map
routines were found in the static scans, and the traced initialization does not
invoke them. This supports the documented map-whitelist removal. The scan does
not exclude every theoretically possible computed call.

Valve describes VAC in terms of detectable cheats on a player's computer and
states ordinary server administrators cannot issue VAC bans. A compatible
server-only rewrite does not, merely by existing, install such a client cheat.
Under the question's assumption of an unmodified client and ordinary compatible
traffic, no reviewed mechanism bans owner or players simply because the server
uses different gameplay code. [Valve VAC FAQ](https://help.steampowered.com/en/faqs/view/571A-97DA-70E9-FF74).

That is not a guarantee for any imaginable behavior. Client-delivered code or
client exploitation changes the premise, and VAC's complete detections are not
public. A listen host is also a client. Separately, secure-server authentication,
master-server sanctions and publisher-issued Game Bans are not the package
progression classifier. `bVACSecured=True` or a secure browser flag is not mod
approval. [Valve disclosure policy](https://help.steampowered.com/en/faqs/view/647C-5CC1-7EA9-3C29),
[game-server API](https://partner.steamgames.com/doc/api/ISteamGameServer),
[Steamworks anti-cheat and Game Bans](https://partner.steamgames.com/doc/features/anticheat).

No VAC signature database or Valve backend policy was reconstructed. This report
establishes local game behavior for pinned binaries, not a deterministic VAC
ban/no-ban oracle.

## Implications for advanced addons and ModernAdmin

For each candidate record exact artifacts/dependencies, where code runs, which
packages clients load, cheat/sentinel side effects, and the actual native write
conditions. Separate formal approval, embedded recognition, static predictions
and observed progression. Neither a security warning nor a successful Steam
write alone describes all four.

Community patches need feature-level review. KFPatcher's own documentation
explicitly includes disabling greylisting functions among its changes; that is
not evidence of publisher approval. KFMapVoteV3's author labels it greylisted,
while the embedded tables name earlier releases. [KFPatcher](https://github.com/InsultingPros/KFPatcher),
[KFMapVoteV3](https://github.com/InsultingPros/KFMapVoteV3).

ModernAdmin's browser assets do not add a game script package, but commands sent
through stock handlers can still have the side effects documented here. The catalog
now applies these findings through an independent progression assessment; see
[the complete catalog review](COMMAND-PROGRESSION.md). Functional execution evidence
remains separate. No guard removal, forced progression, binary patch or new operator
command was implemented.

Remaining evidence limits are explicit: no end-to-end progression test for
modified packages, no guarantee of every runtime initialization order, incomplete
coverage of possible indirect/external GCDKS consumers, and no visibility into
private Valve enforcement.
The central package classifier, client write gates, achievement message route and
separate sentinel are now traced; they are no longer inferred solely from
community whitelist terminology.

## Native evidence index

This index identifies the bounded functions and data used for the conclusions;
it deliberately does not distribute proprietary disassembly.

| Finding | Static location / cross-check |
| --- | --- |
| Loaded-code package classifier | Linux `0x083daac0`; Windows `0x103c4950`; table contents compared between platforms. |
| File hashing | Linux `DoMD5Check` at `0x083db007`; whole-file MD5 processing and hexadecimal formatting inspected. |
| Map reset | Windows `0x103bd1e0`; Linux `SteamOnMapChange` has a call from `UGameEngine::LoadMap`. |
| Client initialization ordering | Windows `GetStatsAndAchievements`, `0x103c5150`, especially the check/assignment at `0x103c516b` through `0x103c51a5`. |
| Client stat guards | Windows Int `0x103bf390`, Float `0x103bf5d0`, Average `0x103bf810`, database flush `0x103bfad0`. |
| Achievement route | Windows native setter `0x103c0ec0`, flush `0x103bd250`, script wrapper `0x103c1bf0`; parsed notification branches in `ULevel::NotifyReceivedText`. |
| Achievement virtual dispatch | Stats vtable `0x1063f670`: slots `0x1cc` and `0x1d0` point to the setter and flush respectively. |
| Steam wrappers | Windows stat setters `0x1054d700`, `0x1054d720`, `0x1054d740`; achievement `0x1054d770`; store `0x1054d7a0`; `SteamUserStats` import resolved. |
| Native sentinel write | Linux `UObject::StaticExec` at `0x0845ddb0`; Windows Core at `0x10151667`. |
| Sentinel preservation | Linux `APlayerController::Tick` near `0x0816d164`, compared with the map-reset writes. |

Absolute-reference and relative-call scans support the function tracing but are
not a proof against arbitrary computed references. No claim of whole-program
formal verification or Valve-side analysis is made.
