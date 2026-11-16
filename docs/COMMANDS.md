# Console and match diagnostics

Select **Console command** to show the command list immediately. Search short labels such as
Player count or Pause / resume game. Changing category reloads the list without another click.
The list shows six rows at a time. Selecting a row previews its syntax and explanation;
**Insert command** copies it to the input, and **Send** executes it. Technical notes are collapsed.
Search accepts labels, keywords and raw syntax. Arrow down moves from search to the list;
Enter inserts the selected row, and Escape returns focus to the command input. You can also type directly in
the console input and use arrows and Tab to insert a suggestion.
Commands run with the stock WebAdmin account's privileges. This is the server console context;
in-game `adminlogin` and `admin` prefixes are unnecessary here. Client HUD, rendering and player
controller commands found in general cheat lists are not automatically server-console commands.

## Command categories

- **Server administration:** 27 common commands for announcements, pause, tick rate, player capacity,
  difficulty, wave/trader state and player readouts. Default for a new browser profile. This is a
  convenience subset of Whitelist-compatible, with the same commands and explanations.
- **Whitelist-compatible:** the full 202 reviewed reads and controls. Existing selections are preserved.
- **Experimental:** 259 headless controls and diagnostics, including raw SET, bot/zed controls,
  recording and profiling. The persistent warning explains possible session/process progression
  restrictions. Send executes without a confirmation dialog; selecting a command previews it; insertion is a separate action.

These categories organize suggestions, not account permissions or validation of manually typed commands.
Use the Players page for kick/ban and minimum players, and Game & map for session changes.

The catalog, evidence filters and research query builder have been removed from the browser UI and
its payload. The [full inventory](COMMAND-CATALOG.md), [per-entry decisions](COMMAND-DECISIONS.md),
[audit](COMMAND-AUDIT.md) and [validation ledger](COMMAND-VALIDATION.md) remain in the repository.
Research coverage and historical execution evidence are unchanged.

All 461 unique offered commands now have specific short help. Setters explain the target and
application caveats alongside their restart-scoped progression warning. Expand **Technical notes**
for the output-handling explanation: why a value is translated, kept in its original units, or
available only in the server log. The [complete presentation review](COMMAND-PRESENTATION.md)
records every entry and its evidence anchor. The build rejects missing descriptions or output decisions.

## Readable output and remembered choices

Choose **Format: Readable** to explain recognized WebAdmin output: named difficulty values, Yes/No
flags, seconds for known timers, and separate labels for class defaults and instantiated objects.
For returned KF player objects, Score is cash and Ping is converted to approximate milliseconds
while retaining its raw byte (255 is capped). KF game lengths map to Short, Normal, Long or Custom.
The remaining-zed HUD label is reserved for KFGameReplicationInfo.MaxMonsters; the game object
field is labeled separately. Unknown classes do not inherit these KF-specific interpretations.
Readable explanations also cover voting percentages and timers, configured time limits in minutes,
spawn protection and idle timeouts, Zed Time duration/speed, match results, network role, pause
ownership, sampled player health and selected perk level. Difficulty-specific cash and wave-time
presets are labeled as presets, and WebAdmin buffer slots are not presented as message totals.
The command picker and autocomplete search these short explanations as well as names and syntax.
Inherited policies are identified as such; reading a stored value does not prove the active KF
state uses that inherited behavior. For example, `WaveTimeElapsed` is a spawn-pacing clock carried
across later waves, `Time` is a warning-timer deadline, and `AdjustedDifficulty` is an inherited
skill value rather than the named KF difficulty. Raw packet-loss units, voice membership bits,
legacy codes and engine coordinates are retained where a stronger interpretation would require
unavailable context. The notes explain each choice.
Unknown output, chat and unattributed numbers stay intact. **Raw** restores the original text.
The translator does not execute commands, infer which administrator issued a reply, or claim that
a default value represents the current match. Both display modes use text rendering, never HTML.

Examples below use synthetic values. The returned class and property together determine the meaning;
a server name of `True` stays `True`, and an unknown/custom class does not acquire stock semantics.

| Returned property | Raw | Readable meaning |
| --- | --- | --- |
| xVotingHandler.MidGameVotePercent | `51` | 51% participation; not a multiplier |
| KFGameType.TimeLimit | `20` | Configured time limit: 20 minutes |
| KFGameReplicationInfo.RemainingTime | `60` | Remaining match time: 60 seconds |
| KFGameReplicationInfo.RemainingMinute | `120` | Clock resync buffer: 120 seconds, despite the field name |
| KFGameReplicationInfo.LobbyTimeout | `-1` | Countdown inactive (-1) |
| LevelInfo.PauseDelay | `45` | Pause start: 45 seconds on the level clock, not a 45-second delay |
| KFGameType.ZedTimeSlomoScale | `0.200000` | 0.200000x (20%) speed, not FPS |
| KFGameType.FriendlyFireScale | `0.250000` | 0.250000x (25%) damage scale |
| KFPlayerReplicationInfo.PlayerHealth | `0` | Sampled health; zero also occurs without a pawn |
| KFPlayerReplicationInfo.ThreeSecondScore | `50` | Recent reward accumulator, cleared every three seconds |
| KFGameReplicationInfo.EndGameType | `2` | Win (2); 0 is no result set, 1 is loss |
| LevelInfo.NetMode | `NM_DedicatedServer` | Dedicated server (NM_DedicatedServer) |
| LevelInfo.Pauser | `None` | No pause owner (None) |
| UTServerAdminSpectator.NextMsg | `0` | Next ring-buffer slot, not zero messages received |

A pause-owner reference alone does not prove its scheduled pause has begun. Selected perk level is
current player-object state, not account history. VAC configuration and the cheats-used actor flag
are observations, not proof of security status or progression eligibility. Packet-loss units, arbitrary
object dumps and unattributed scalar replies are not guessed. Unknown enum values remain visible.

These mappings use the published class declarations and consumers already indexed in
[property facts](../src/command-property-facts.json) and the [configuration validation ledger](COMMAND-VALIDATION.md):
KFGameType startup/timer/end-game paths, KFPlayerReplicationInfo's sampling timer, LevelInfo's clock
and network-role definitions, GameReplicationInfo clock resync, xVotingHandler thresholds/timer,
and MessagingSpectator's ring buffer. This is static interpretation of known output, not additional
live command or progression verification. Shared presentation mappings live in
[console-properties.js](../src/console-properties.js), without shipping the research catalog.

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

The full compatible list includes additional configuration readouts. Dedicated mutation controls
are not added merely because a property exists. Some settings are exposed by stock configuration
handlers; others are overwritten during initialization. Raw SET remains Experimental because its
progression restriction can survive map travel. PAUSE is a reviewed compatible toggle through
WebAdmin, including when bAdminCanPause is false; see the validation ledger.

## Minimum players and progression

Minimum players is the inherited bot-fill target for humans plus bots, not a required human
lobby population. KF defaults to disabling friendly bots, so changing this value alone does not
enable them. This comes from [DeathMatch.NeedPlayers](https://github.com/InsultingPros/KillingFloor/blob/main/UnrealGame/Classes/DeathMatch.uc)
and KF's AddBot gate. Normal human-only hosting should leave it at zero.

Source inspection found explicit cheat-state writes in `KillZeds`, `AddBots` and `AddNamedBot`.
They appear only in Experimental, not Server administration or Whitelist-compatible. Built-in does not mean perk-safe.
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
