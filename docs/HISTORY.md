# Match observations and local data

ModernAdmin records observations while your browser is open and sampling the server. It does
not install a mutator, modify game code, or run a background service on the game host.

## Enable recording

In Local history, enable **Record match observations and player names**. Use Refresh session
for a manual sample, or enable background refresh. Hidden tabs, edits and pending actions pause
automatic refresh. Recording is independent of the count-only history checkbox.

**Include game clock** is a separate opt-in. It runs the fixed read-only
`getall KFMod.KFGameReplicationInfo ElapsedTime` query at most every 30 seconds per map.
It needs console privileges. A missing/denied/unverifiable response leaves the clock unavailable;
it never substitutes wall time for game time.

## Collected fields

| Data | Source and meaning |
| --- | --- |
| Map and game type | Stock current-game page |
| Display name, kills, deaths, suicides, team kills | Stock scoreboard |
| Score and ping | Stock current-players page, when available |
| Cash | For stock KFGameType, the Score property represents cash |
| Game clock | Optional console readback for the active KFGameReplicationInfo object |
| First/last seen; join/leave/rejoin sightings | Differences between browser samples |
| Session boundary | Observed map/game change, or a sampled game-clock reset |
| Last-match player statistics | Last observed values retained on the previous session |

KF1's player-state implementation initializes Score from starting cash and adds monetary rewards
to it; it is not a separate kill total. See
[KFPlayerReplicationInfo](https://github.com/InsultingPros/KillingFloor/blob/main/KFMod/Classes/KFPlayerReplicationInfo.uc).
The elapsed-time field belongs to the replicated game state; see
[KFGameReplicationInfo](https://github.com/InsultingPros/KillingFloor/blob/main/KFMod/Classes/KFGameReplicationInfo.uc).
The game source is referenced for behavior and is not distributed by this project.

## Limits and uncertainty

- Match history retains at most 100 observed sessions, seven days, 128 players/session and
  1,000 events/session. Old sessions are pruned above roughly one million JSON characters.
- Count history separately retains 300 samples/seven days.
- Values are last-seen, not guaranteed final scores. If the browser missed the end of a match,
  no final result is invented. Wins/losses and waves are not inferred.
- Times are browser observation timestamps. A player can join and leave entirely between samples.
- Hidden-tab/network gaps are marked; players missing after a gap are not assigned exact leave times.
- Names are not stable account identities. Renames and duplicate names can make matching ambiguous.
  No IP addresses or account/Steam identifiers are stored to resolve that ambiguity.
- Map changes split observations. Same-map restarts may be missed when clock sampling is off.
  A decreasing sampled clock marks a possible reset, not a certified round transition.
- Console output is a shared rolling buffer without request IDs. The clock parser ignores class
  defaults and requires the active map object plus changed output, but concurrent admins/chat
  still limit correlation. It is not an audit-grade telemetry API.
- Each origin/port and WebAdmin path has separate storage. Prefer one observing tab per instance;
  multiple tabs are not a coordinated recording service.
- When storage is denied/full, the UI continues in memory for the current tab.

Turning recording off stops collection but keeps existing records. **Clear local history**
removes both match and count records. **Export JSON** downloads match observations, including
recorded display names; it excludes commands, chat, credentials and raw HTML. Keep or share
exports deliberately. Removing the UI from the server does not erase browser storage.

## Continuous server-side recording

History does not inherently have to live in a browser. The current implementation does because
this project installs only a web template: stock UWeb has no endpoint for storing arbitrary
match records and no background job that runs this JavaScript after the browser closes.

A separate collector could poll loopback WebAdmin and write SQLite or JSON on the host without
changing game packages. It would be a background service, not necessarily another web application.
Read-only stock queries are a plausible whitelist-compatible approach, but this is a proposed
architecture, not a verified collector or a certification. It would need credential protection,
retention rules, restart recovery and a way for the UI to retrieve records. Polling still misses
events between samples; parsing existing logs may supplement it but does not guarantee every
final score. No collector or new server service is installed by ModernAdmin.

## Theme choices and contrast

Appearance presets and custom colors are browser-local. Text/button checks use a minimum 4.5:1
contrast; control boundaries and focus checks use 3:1. Values are compared before rounding, and
invalid custom combinations cannot be applied. These checks follow the W3C explanations for
[text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and
[non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).
They are not a claim of a complete accessibility audit.
