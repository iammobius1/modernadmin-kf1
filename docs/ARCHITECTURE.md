# Architecture

```text
Browser (ModernAdmin HTML / CSS / JavaScript)
    |
    | same-origin HTTP, existing browser authentication
    v
KF1 UWeb -> stock xWebAdmin handlers -> game state / built-in console commands
```

The runtime contains no new server process. `tools/build.py` bundles original frontend source
into `ServerAdmin/rootframe.htm`, served through the existing rootframe route. It uses inline
CSS and JavaScript because KF1 does not expose a general static-file server for arbitrary JS
bundles. The build is ASCII so legacy HTTP charset declarations cannot corrupt the shell.
Responses from existing handlers are decoded using their declared charset, falling back to
Windows-1252 when unspecified. No game-supplied strings are interpolated into the shell.

## Files and responsibilities

- `src/rootframe.html`: semantic UI shell and navigation.
- `src/styles.css`: responsive presentation with no external fonts or assets.
- `src/app.js`: existing-handler adapter, text-only rendering, explicit user actions.
- `tools/build.py`: deterministic single-template build and checksum manifest.
- `tools/install.py`: local filesystem plan/install/restore; no network or process control.
- `tools/preview.py`: synthetic local development fixture, never a production backend.
- `tests`: browser behavior and installer safety/rollback contracts.

## Handler contract

| Route | Request | Purpose |
| --- | --- | --- |
| `current_game` | GET | Read map options, selected map, current game type and scoreboard |
| `current_game` | POST `MapSelect`, `SwitchMap=Switch` | Normal map travel preserving the active game class/mutators |
| `current_console` | POST `SendText` | Fixed built-in settings/readback commands |
| `current_console_log` | GET | Read escaped console output from the existing spectator buffer |

The map list must contain the selected value and normal `SwitchMap` control. Its values are
used verbatim (case matters on Linux), excluding URL-option/newline injection. The frontend
never manufactures travel URLs or changes game type. Its map form requires confirmation.

The seasonal controls support the stock `KFMod.KFGameType` only:

```text
get KFMod.KFGameType SpecialEventType
set KFMod.KFGameType SpecialEventType <one of four fixed enum values>
getall KFMod.KFGameType MonsterCollection
```

The four enum values are `ET_None`, `ET_SummerSideshow`, `ET_HillbillyHorror`, and
`ET_TwistedChristmas`. `ET_None` means the regular setting in the tested setup; stock event
selection or other game modifications may influence what actually spawns. Display the active
collection separately rather than assuming the selected setting describes the running match.

Requests are serialized within this page. There is no automatic polling, background mutation,
automatic retry or cross-instance access. A timeout after a mutation is an uncertain outcome,
not permission to repeat it. Controls retain the game server's authorization checks; UI state
is not a security boundary.

## Parsing limitations

KF1 returns legacy HTML, not a structured API. ModernAdmin parses detached documents and copies
only text and known option values into its own DOM. It does not insert fetched HTML or execute
scripts from those pages. Scoreboard headings currently target the stock English templates;
unknown/localized tables display an unavailable state instead of an invented player count.

Console results are read from the stock rolling message buffer. The adapter recognizes
`WebAdmin:` output and the active `KFGameType` object, but the buffer is shared and has no request
IDs. Concurrent administrators and player chat can make readback ambiguous (including a player
choosing the name `WebAdmin`). This is not a transactional settings API or a durable audit log.
The UI does not claim game-file persistence is verified merely from runtime readback. Better
result correlation and concurrent-administrator tests are pre-release work.

## Whitelist boundary

Deploy only web presentation files. Do not introduce/recompile `.u` packages, replace native
binaries, inject code, add mutators, or bypass perk/whitelist enforcement. New features should
be expressed through existing supported administration behavior. If a feature requires game
code changes, reevaluate it explicitly instead of quietly broadening this project's contract.

## Reference material

The following KF1 source references were inspected for behavior; their code is not bundled or
relicensed by this repository:

- [UTServerAdmin: authentication, routes, templates](https://github.com/InsultingPros/KillingFloor/blob/main/XWebAdmin/Classes/UTServerAdmin.uc)
- [xWebQueryCurrent: map travel and console handling](https://github.com/InsultingPros/KillingFloor/blob/main/XWebAdmin/Classes/xWebQueryCurrent.uc)
- [UTServerAdminSpectator: console message formatting](https://github.com/InsultingPros/KillingFloor/blob/main/XWebAdmin/Classes/UTServerAdminSpectator.uc)

The source archive describes its v1065 material as exported from a clean game installation.
Installed-version behavior must still be tested rather than assuming every archive revision
matches every server.
