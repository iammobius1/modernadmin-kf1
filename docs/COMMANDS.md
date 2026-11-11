# Console and match diagnostics

The command library inserts text; it never executes on selection. Type a prefix or keyword
(for example `trading`) for suggestions, use arrows and Tab to insert, then Send explicitly.
Commands run with the stock WebAdmin account's privileges. This is the server console context;
in-game `adminlogin` and `admin` prefixes are unnecessary here. Client HUD, rendering and player
controller commands found in general cheat lists are not automatically server-console commands.

## Searchable command inventory

Open **Command catalog and research** on Console & chat. The 1,378 entries retain the original
research and add exact validated configuration invocations. **Operator tools** offers 55 readouts
and 27 controls: match diagnostics, all four seasonal variants, stock SAY/PAUSE, and GET/GETALL/SET
for 21 configuration properties. Normal suggestions use the same 82-entry list. SET templates
require replacing `<value>`; selecting one never sends it. Read each setting's limits first.

The [validation ledger](COMMAND-VALIDATION.md) records map/restart persistence, URL overrides,
voting-handler absence, source semantics and exact command-route probes.

Filter WebAdmin use, execution evidence and semantic evidence independently. Each entry separates
**Execution**, **Meaning**, **Tested conditions**, and **Effects / safety**, with source/eligibility limits
under an expandable detail. A live response can coexist with unknown meaning, defaults-only results
or unacceptable cost. Research candidates and excluded/client-only entries remain searchable without
an Insert shortcut. Inserting an operator command never executes it.

The former 717 response-tested small reads remain recorded; that evidence alone does not make them
useful WebAdmin features. Promotion requires a concrete operator purpose, suitable WebAdmin context,
understood meaning/effects and recorded tests. Existing stock UI workflows are separate from this
console-catalog assessment and retain their behavior.

The [full inventory](COMMAND-CATALOG.md) records the build, source links, native addresses and
724 private-server read attempts covering 721 distinct queries. The audit indexes 3,763 script files
and 30 native dispatcher symbols, including thunks. Generic commands have an open-ended argument
space: no finite preset list can enumerate every loaded class/property or future package. The query
builder, collapsed under **Research query builder**, therefore accepts an explicit `Package.Class` and property for GET/GETALL, and rejects extra
arguments or separators. A listed source class need not exist in the running server.

Do not treat a successful property read as permission to change it. Bot/spawn, cheats, debug/stress,
recording, arbitrary SET/POKE and gameplay mutations were not used to explore the private server.
Large object-tree/linker dumps can also make the shared output buffer slow; those are reference-only.

## Readable output and remembered choices

Choose **Format: Readable** to explain recognized WebAdmin output: named difficulty values, Yes/No
flags, seconds for known timers, and separate labels for class defaults and instantiated objects.
Unknown output, chat and unattributed numbers stay intact. **Raw** restores the original text.
The translator does not execute commands, infer which administrator issued a reply, or claim that
a default value represents the current match. Both display modes use text rendering, never HTML.

Chat versus command mode was already remembered before 0.6; both directions now have explicit
fresh-load regression coverage. Format and output filters persist too. These preferences are scoped
to the browser's origin: changing tunnel port, hostname (`localhost` versus `127.0.0.1`), browser
profile or private browsing creates a separate preference store.

## Player controls

Kick, Session ban and Ban checkboxes select player actions. The moderation button applies those
selections. **Set** belongs to Minimum players and saves only that bot-fill target. The stock handler
processes checked moderation fields on any submitted form, so ModernAdmin removes those fields from
Set submissions and excludes minimum-player fields from moderation submissions. Global **Refresh**
reloads the player roster; pending selections require confirmation before being discarded.

## Reads available beyond the stock interface

The Overview diagnostics button makes eleven sequential read queries, only when clicked.
It shows the effective/current tick rate, wave index/final index, remaining-zed HUD counter,
wave activity, trader countdown/open state, game clock, current-wave kills and difficulty.
The display identifies the sampled map/time; it is not synchronized telemetry or stored history.
Failed/unrecognized values remain unavailable. Class defaults and other map objects are ignored.
A detected map change discards the snapshot. Shared console output is not a trustworthy audit API
when multiple administrators or chat messages interleave with a request.

Examples:

```text
getmaxtickrate
getcurrenttickrate
getall KFMod.KFGameReplicationInfo WaveNumber
getall KFMod.KFGameReplicationInfo TimeToNextWave
getall KFMod.KFGameType ZombiesKilled
getall KFMod.KFGameType bTradingDoorsOpen
getall KFMod.KFGameType GameDifficulty
get KFMod.KFGameType KFGameLength
```

`get` reads a class default; `getall` enumerates objects and can include class defaults as well
as the running game. The library labels this distinction. The wave index is zero-based and
can represent a prepared wave outside combat. `ZombiesKilled` resets for each prepared wave,
so it is not a lifetime or whole-match total. Fields are defined by
[KFGameReplicationInfo](https://github.com/InsultingPros/KillingFloor/blob/main/KFMod/Classes/KFGameReplicationInfo.uc)
and [KFGameType](https://github.com/InsultingPros/KillingFloor/blob/main/KFMod/Classes/KFGameType.uc).

Other inspected candidates include lobby timeout, late-join policy, standard game length,
wave interval, bot counts and bandwidth defaults. Reads remain in the research catalog; dedicated mutation
controls are not added merely because a property exists. Some are already available under a
stock settings category, and some are overwritten during game initialization or difficulty setup.
Custom length/debug/gameplay tweaks need separate progression testing. Regular/Christmas seasonal
appearance is the existing tested next-map exception. The stock WebAdmin `pause` toggle remains a
research candidate here: its handler is inspected, but a dedicated live trial is not recorded.

## Minimum players and progression

Minimum players is the inherited bot-fill target for humans plus bots, not a required human
lobby population. KF defaults to disabling friendly bots, so changing this value alone does not
enable them. This comes from [DeathMatch.NeedPlayers](https://github.com/InsultingPros/KillingFloor/blob/main/UnrealGame/Classes/DeathMatch.uc)
and KF's AddBot gate. Normal human-only hosting should leave it at zero.

Source inspection found explicit cheat-state writes in `KillZeds`, `AddBots` and `AddNamedBot`.
They are deliberately absent from convenience presets. Built-in does not mean perk-safe.
No game binaries, packages, whitelist logic or anti-cheat mechanisms were changed.

## Research and verification

Inspected the installed Linux `ucc-bin-real` statically, without attaching to or patching a
running process. SHA-256: `1ddb2110e71400137dc4fc527af94458556b08c0649f5ba65307f95811484756`.
`UGameEngine::Exec` at `0x08129874` dispatches GETCURRENTTICKRATE and GETMAXTICKRATE;
`UObject::StaticExec` at `0x0845d1fe` dispatches GETALL. The string references and disassembly
were corroborated with live read queries. These addresses describe that build only.

The installed script package was also inspected for property/function names. Published scripts
provide semantic context; neither a symbol nor a string alone proves a command is reachable
from WebAdmin. The initial audit exercised 28 read queries; the expanded 0.6 audit is linked above.
The candidate names `KFGameReplicationInfo.WaveNum` and `bGameEnded` were rejected by that build;
the verified wave field is `WaveNumber`. No debug/gameplay-changing commands were trialed.
The replication object's `NumMonsters` exists but is not the maintained remaining-zed display;
the UI uses `MaxMonsters`, which the game updates when preparing waves and killing zeds.
The [stock console handler](https://github.com/InsultingPros/KillingFloor/blob/main/XWebAdmin/Classes/xWebQueryCurrent.uc)
special-cases chat and pause, checks permissions, then forwards other commands to the engine.

Source archives, binaries, real console captures and credentials are not redistributed here.

## Shared output and sampling cost

The console is the game's rolling WebAdmin buffer, shared with other administrators. Diagnostics,
seasonal-setting reads and optional history-clock sampling also write replies there. The saved Show
filter can hide WebAdmin replies or show only those replies. Hiding them also hides manual command
results/errors; the filter does not prevent the game from generating output and is not a chat archive.

A full diagnostic sample now uses 25 HTTP requests: two map checks, eleven command POSTs and twelve
console reads. Reusing each readback as the next baseline removes ten redundant reads. Commands remain
sequential because results share one buffer. Readings are not atomic, and map changes invalidate them.
Difficulty displays the exact value plus Beginner (1), Normal (2), Hard (4), Suicidal (5), or Hell on Earth (7).
Other values are labeled Custom / unknown.
