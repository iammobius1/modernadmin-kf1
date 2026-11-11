# Architecture

```text
Browser: original HTML/CSS/JavaScript
    | same-origin requests, existing browser authentication
KF1 UWeb -> stock xWebAdmin handlers -> game state / built-in commands
```

There is no additional runtime server. `tools/build.cjs` bundles the frontend into
`Web/ServerAdmin/rootframe.htm`. Inline assets use an existing UWeb route: KF does not expose
a general static-file server for arbitrary JS. The build normalizes line endings and checks
ASCII output. Handler responses use their declared charset, with Windows-1252 as the fallback.

## Implementation

- `src/rootframe.html`, `styles.css`, `admin.css`: responsive shell and form presentation.
- `src/app.js`: requests, overview, map travel, seasonal settings and shared action lock.
- `src/admin.js`: stock form adapter, navigation, refresh and count history.
- `src/panels.js`: reconstruct compact forms, bot rosters, mutator groups and rotation layouts.
- `src/console.js`: command suggestions, reference, filtering and transient command recall.
- `src/history.js`: bounded opt-in match/player observations and optional game clock.
- `src/themes.js`: color presets, custom colors and WCAG contrast calculations.
- `tools/build.cjs`: deterministic template and checksum manifest.
- `tools/install.cjs`: optional filesystem installer with verified backup and restore.
- `tools/preview.cjs`: local synthetic fixtures; never a production backend.
- `tools/package.cjs`: source-inclusive release assembly.
- `tests/unit`, `tests/browser`: installer contracts and Firefox/Chromium behavior.

## Stock feature coverage

| Area | Features |
| --- | --- |
| Current game | Map and game type, scoreboard, level restart |
| Players | Player actions, kick/ban controls and minimum players |
| Console | Output, chat and explicit commands |
| Bots / mutators | Existing bot and mutator controls |
| Defaults | Every category discovered from the stock settings menu |
| Maps | Rotation selection, creation/deletion, add/remove/reorder |
| Access policies | IP and player-ID policies |
| Voting | Game configurations and mutator selections |
| Administrators | Account/password, users, groups, memberships, managed groups, privileges |

Features retain the server's permissions and availability. Advanced account administration
requires the stock advanced access-control handler; ModernAdmin does not enable it. Categories
are discovered, not hardcoded to one server's configuration or filesystem arrangement.

### Legacy HTML adapter

The adapter fetches stock pages and reconstructs an allowlist of inert elements and standard
form controls. It does not insert raw response HTML or execute stock JavaScript. Scripts,
event attributes, styles, media, external targets and original DOM IDs are discarded. Frame
responses are resolved into modern panels by fetching their menu and main routes.

Form names, values, hidden context, multiple selections, disabled/checked states and the exact
clicked submit button are preserved. Fields receive explicit form associations; Chromium loses
some associations when parsing the stock invalid table-row form layout. This behavior is covered
by both browser engines. Password-named inputs are masked.

POST uses exactly `application/x-www-form-urlencoded`. The tested UWeb engine rejects the
`;charset=UTF-8` suffix that modern fetch otherwise adds. This was reproduced on the live
server, fixed, and made part of the fixture contract.

Changing actions require confirmation. Legacy delete/restart links are submitted using POST
after confirmation. Read-only navigation never follows a changing link automatically. HTTP 200
alone is not evidence of a successful setting change: the UI presents the handler's response.
Requests are serialized, and failed mutations are never automatically retried.

## Seasonal settings

Built-in commands read/set `KFMod.KFGameType SpecialEventType` and read the active
`MonsterCollection`. The choices are `ET_None`, `ET_SummerSideshow`, `ET_HillbillyHorror`
and `ET_TwistedChristmas`. The configured next-map setting is shown separately from the
active collection. Normal `current_game` map travel applies the setting without a process restart.
Other game modifications or event selection can affect what actually spawns.

Map names are taken verbatim from the handler's options, preserving Linux filename case.
Game & map stages selections locally. Stock `SwitchGameType` only previews the configuration
and map list; it does not travel. The final action uses `SwitchMap` for the current type or
`SwitchGameTypeAndMap` when changing type, issuing one travel request. If an optional seasonal
change is selected, it is set and read back first. Failure stops travel; the already-saved
seasonal setting is not automatically rolled back after an uncertain travel response.

Forms no longer retain the stock decorative table layouts. The adapter extracts labeled controls
into grids, groups radio choices by their original name, preserves independent checkboxes, and
retains actual data tables where appropriate. Error pages become a single structured message.

## Background refresh and browser history

Refresh is optional and defaults off. Async fetch and a completion-based timer update map/player
values and the active player/console view without a document reload. Intervals are 5, 15, 30 or
60 seconds. Polling pauses while hidden, editing, confirming, or performing another action.
Failures back off up to 60 seconds. It does not repeatedly submit console setting commands.

Count history is opt-in (300 samples/seven days). Match history is a separate opt-in that records
display names, selected statistics and observation events, bounded to 100 sessions/seven days.
Optional game-clock sampling uses a fixed read-only console query at most once per 30 seconds
per map. No setters run during refresh. See [HISTORY.md](HISTORY.md) for exact fields, sources,
limits and ambiguity. Browser origin plus WebAdmin path scopes storage; distinct tunnel ports
have distinct histories. Storage failure falls back to memory. Turning recording off stops
collection; Clear removes previous count and match records.

Theme colors are validated against derived panel/input/button colors: normal text at least 4.5:1,
control boundaries/focus at least 3:1. Custom combinations failing checks cannot be applied.
Console completion only inserts text; sending remains a separate explicit action.

Background reads use the same serialization gate as mutations but do not disable or dim the
page's controls. The polling preference itself is excluded from the focused-input edit guard.
Unchanged options/scoreboard rows retain their nodes. Game drafts still pause polling on their
page, and user actions wait for an in-flight background request rather than overlapping it.

Rotation listboxes mirror selection into the original hidden multi-select controls. Pointer and
keyboard interactions submit the original stock action with repeated selected fields; they do
not invent a bulk-replacement API. The working-list behavior and persistence buttons are detailed
in [Rotations](ROTATIONS.md). [Match diagnostics](COMMANDS.md) use an explicit on-demand read batch;
they do not run every polling tick or persist console output.

## Boundaries and limitations

UI state is not authorization: stock handlers remain authoritative. This project changes no
game binaries, script packages, mutators or whitelist logic. Gameplay settings keep their
original consequences for progression.

Stock HTML is not a stable structured API. Scoreboard parsing targets the stock English
templates; unknown tables show unavailable values rather than invented counts. Console readback
uses a shared rolling buffer with no request IDs. Concurrent administrators and player chat
(including a player called WebAdmin) can make readback ambiguous. Runtime readback does not
prove disk persistence and is not a durable audit log.

## Behavioral references

These game-source references were inspected; their code/assets are not redistributed or
relicensed here:

- [UTServerAdmin](https://github.com/InsultingPros/KillingFloor/blob/main/XWebAdmin/Classes/UTServerAdmin.uc)
- [xWebQueryCurrent](https://github.com/InsultingPros/KillingFloor/blob/main/XWebAdmin/Classes/xWebQueryCurrent.uc)
- [UTServerAdminSpectator](https://github.com/InsultingPros/KillingFloor/blob/main/XWebAdmin/Classes/UTServerAdminSpectator.uc)

Installed-version behavior must be verified independently of source archives.
