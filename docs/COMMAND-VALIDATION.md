# Command validation ledger

For static progression restrictions, package eligibility and the distinction
from VAC, see [Eligibility and VAC boundaries](ELIGIBILITY-AND-VAC.md).

**Static eligibility correction:** ordinary raw config SET commands can reach
`UObject::StaticExec`, which writes the process-wide `GKilledChild` progression
sentinel after applying a resolved property. Config metadata alone does not
exempt that path. The lifecycle observations below verify changes/persistence,
not perk or achievement progression. No sentinel-triggering runtime test was
performed for this correction. Stock form handlers and raw console SET must be
assessed by their actual implementation rather than grouped by setting name.

Recorded 2026-11-11 against an authorized, empty Linux KF1 1.0.6.5 private server.
This extends the earlier 724 read probes with configuration writes, map travel,
process restarts, seasonal changes and route-specific command probes. It does not
claim that every engine token is an effective WebAdmin command.

## Configuration lifecycle

Twenty-one config/globalconfig properties were checked. Twenty changed to a
different value in the first trial; MinMapCount initially received its existing
value and was therefore retested separately with a different value. Every
configured value survived normal map travel and a process restart.

| Family | Properties | Live observation |
| --- | --- | --- |
| KFGameType | MaxPlayers | Changed immediately; A2S capacity agreed. After travel/restart, the live capacity returned to six while the default stayed five. KFGameType initialization reads the MaxPlayers URL option and clamps it to 0-6. |
| KFGameType | MaxSpectators, MaxIdleTime, LobbyTimeOut, bAdminCanPause, bNoLateJoiners | Defaults and live instances changed. Live values were checked again after travel/restart. Client admission, idle kicking and readiness countdown behavior were not exercised. |
| GameReplicationInfo | ServerName, ShortName | Defaults and live instances changed and persisted. A2S independently confirmed the advertised ServerName. |
| BroadcastHandler | bMuteSpectators, bPartitionSpectators | Defaults and instantiated broadcast handlers changed and persisted. Source inspection identified administrator/match-state exceptions; no populated chat trial. |
| xVotingHandler | bKickVote, bMapVote, VoteTimeLimit, ScoreBoardDelay, bAutoOpen, MidGameVotePercent, bScoreMode, bAccumulationMode, MinMapCount, RepeatLimit, KickPercent | Defaults and existing instance changed immediately. With both vote features disabled, the next map had no voting-handler instance: GETALL returned defaults only. Defaults survived restart. A separate MinMapCount trial with voting enabled also confirmed the live value after travel/restart. No election or real-player kick was performed. |

`GET` reads class defaults. `GETALL` includes defaults and existing instances.
Neither a successful SET nor a readable default proves that a feature is active.
Changing a config field also does not reconstruct timers, client replication
objects or initialization that already happened. Normal next-map application is
preferable for voting changes. Startup and travel URL options remain authoritative
for settings that initialization reads from the URL.

The research catalog retains GET, GETALL and SET templates for these properties.
The progression review withdrew SET templates from whitelist-compatible suggestions.
The complete audit now offers them through Experimental suggestions,
which selects that category and its warning. Functional evidence remains visible alongside
the process restriction; this is not progression clearance.
Each record documents meaning, limits and the tested lifecycle separately; see
[the complete progression pass](COMMAND-PROGRESSION.md).

## Stock handler controls

| Invocation | Recorded result | Remaining boundary |
| --- | --- | --- |
| PAUSE, then PAUSE | Live Level.Pauser changed from None to the WebAdmin spectator's replication info and back to None. Repeated successfully with bAdminCanPause=False. | The stock web handler bypasses the player-admin pause gate. Connected-client display and simulation timing were not independently measured. |
| SAY with a unique marker | Announcement appeared in the shared chat buffer. Published handler calls the game broadcast path. | No connected-client receipt test. |
| SpecialEventType ET_None / ET_TwistedChristmas | Earlier normal-map-travel trials confirmed regular/Christmas active collections. | No real-client visual or perk-progression certification. |
| SpecialEventType ET_SummerSideshow / ET_HillbillyHorror | New normal-map-travel trials confirmed KFMonstersSummer / KFMonstersHalloween active collections. | These trials did not separately test seasonal persistence across process restart or client visuals. |

## Native and script routing

The installed Linux server and Windows client binaries were inspected read-only.
The stock web handler special-cases SAY, PAUSE and DUMP; it applies permission
checks before forwarding ordinary commands through Level.ConsoleCommand.

```mermaid
flowchart LR
  W[Stock WebAdmin handler] --> A[Level / Actor ConsoleCommand]
  A --> E[GameEngine Exec]
  E --> O[Engine / Object native dispatch]
  P[Player console] --> U[Player Exec]
  U --> S[Player/controller ScriptConsoleExec]
  P --> E
```

Linux Actor::execConsoleCommand calls the engine Exec vtable entry. The inspected
Windows implementation follows the equivalent engine interface. The player
implementation has an additional player execution path. Thus a discovered script
`exec` declaration is not sufficient evidence of WebAdmin reachability. This does
not imply that every similarly named native command is unreachable.

| Exact probe | WebAdmin observation | Classification |
| --- | --- | --- |
| PlayerList, ListPlayers | No new console response | No effective WebAdmin workflow established; use the Players page. |
| InfoQuery | No new console response | Player script additionally gates this on debug mode; debug mode was not enabled. |
| GetWeaponStats | No new console response | Published base script body is empty. |
| GETPING, GETLOSS | No new console response | Player/connection context is not supplied by the tested bridge. |
| NAMECOUNT | Numeric engine name-table count | Engine research diagnostic, not a player count. |
| SOCKETS | Connections header, no connection rows | Readable but populated output and privacy-aware presentation still unverified. |

Each probe was bracketed with a known read and rolling-buffer comparison; an old
reply was not counted as a new response. A silent response is recorded as such,
not promoted into a universal claim that the command can never execute elsewhere.

The 226 property queries against UTServerAdminSpectator are now identified as
WebAdmin/controller internals. Their successful reads did not establish anything
about real connected players. Native parser tokens still retain their dispatcher
context: a token can be a nested option rather than a standalone command.

## Generic SET is not a universal safe escape hatch

The original trial examined UGameEngine::Exec property flags during SET. On the inspected Linux
build, branches for properties lacking Config/GlobalConfig flags write the GCDKS
global. The full downstream meaning of that global was not established here.
Subsequent tracing found the separate Core GKilledChild write described at the top of
this ledger: ordinary config SET can reach it too. The earlier config-only selection
did not establish progression safety.
It was neither reset nor bypassed. These trials used source-declared config or
globalconfig properties only. Known cheats-used writes, spawning, arbitrary
gameplay-state changes and binary/package patches were not trialed.

NetServerMaxTickRate was deliberately omitted from this SET lifecycle experiment:
its native property flags were not established by the script declaration audit.
Previously verified tick readouts remain available. More evidence is needed before
promoting a live tick-rate setter on the basis of this experiment.

## Reproducibility and restoration

The private trial saved every instance System/*.ini before mutation, retained
ownership/modes, checked zero players before disruptive operations, and used
normal stock WebAdmin map changes. Original INI bytes, native executable hash and
map were verified after restoration. Public container identities, PIDs and start
times remained unchanged. The A2S VAC flag remained true; that is not evidence of
whitelist certification or persisted perk gains.

Analyzed binary SHA-256 fingerprints:

| Binary | SHA-256 |
| --- | --- |
| Linux ucc-bin-real | `1ddb2110e71400137dc4fc527af94458556b08c0649f5ba65307f95811484756` |
| Windows Engine.dll | `1a9ca693f1810f5bdb57d618ea0a6abe75c370cf19fdebb03ed292304eb636af` |
| Windows Core.dll | `570c6edc97a61d3f8ae8096e30b1ec8860d1239d05f4f532e65965cd1660953c` |

The [published scripts](https://github.com/InsultingPros/KillingFloor), installed
binaries, and private captures informed this ledger. Only factual classifications
and sanitized observations are published. No credentials, raw server captures,
proprietary source bodies or binaries are distributed with ModernAdmin.
