# ModernAdmin KF1

A modern WebAdmin interface for **Killing Floor 1**, served directly by your game server.
Manage a single KF installation through its existing WebAdmin address and administrator login.
No additional web service, game package, mutator, or client download is required.

![ModernAdmin overview with map controls, seasonal zeds and a player scoreboard](docs/screenshots/overview.png)

## Features

- **Live session:** stage game type, map and optional seasonal zeds, then load once with a single
  confirmation. Overview, player moderation, bot quantity/rosters and clearly labeled mutator groups.
- **Configuration:** browser-saved section folders, aliases, ordering and collapse preferences, with
  drag-and-drop or keyboard/touch controls and layout import/export/reset. No per-mod mappings required.
  Map rotations with locally queued group drag/keyboard edits and
  explicit Apply & save / Apply & use controls, every settings category exposed by the server, IP/ID access
  policies, voting configurations and level restarts.
- **Administration:** accounts, groups, memberships and privileges when the server exposes
  stock advanced administration. ModernAdmin does not change the access-control mode.
- **Console and chat:** saved output filters (all, hide WebAdmin replies, replies only), announcements,
  remembered chat/command selection, optional readable output, and keyword suggestions available
  immediately on a fresh load. A compact searchable picker and autocomplete use short, readable labels. Select an entry to see
  its syntax and a short explanation; longer technical notes stay collapsed. Three categories filter both:
  **Server administration** is a 27-command shortlist for everyday announcements, pause, tick rate,
  player capacity, match state and player readouts. It is the default for new browser profiles.
  **Whitelist-compatible** retains all 202 useful reads and reviewed controls; **Experimental** contains
  259 headless controls and diagnostics, including configuration setters, bot/zed controls, recording and profiling.
  Experimental displays a persistent warning about session/process progression restrictions. Selecting a
  command previews it; **Insert command** fills the input; **Send executes it without a confirmation dialog**. The category is
  remembered per address, but command text is not stored. Categories organize suggestions, not server
  permissions or validation of manually typed commands.
  Readable output adds units and names for known voting thresholds, timers, Zed Time, player state
  and match results while preserving Raw output. [Examples and interpretation limits](docs/COMMANDS.md#readable-output-and-remembered-choices).
  All 461 unique suggestions have specific help; Technical notes explain output interpretation and
  deliberate raw-output limits. [Complete presentation coverage](docs/COMMAND-PRESENTATION.md).
  The catalog and research query builder are not shipped in the WebAdmin UI. Research remains in the
  repository: [decisions for all 1,378 records](docs/COMMAND-DECISIONS.md) and
  [audit and exclusion proofs](docs/COMMAND-AUDIT.md).
- **Match diagnostics:** on-demand stock read queries for wave state, trader countdown, zed counters,
  difficulty, elapsed time and effective tick rate. No gameplay changes or custom packages.
- **Seasonal zeds:** select regular, Summer, Halloween or Christmas appearances for the next map;
  see the configured theme separately from the active collection.
- **Optional background refresh:** update session values without reloading the page. Polling
  pauses for edits, hidden tabs and confirmation dialogs, and backs off after failures.
- **Optional local history:** count samples plus separately enabled match/player observations:
  names, join/leave sightings, last-seen kills/deaths, score/cash and ping. Optional read-only
  console sampling adds the game clock. Export or clear records locally. Collection is bounded
  and pauses when the browser is not observing; these are not guaranteed final-match results.
- **Appearance:** 13 presets including black/red, green, blue, white, gray, amber, teal, violet,
  orange, paper and ice; custom background, foreground and
  accent colors with enforced text, button and focus contrast checks. Optional installed KF1 icon,
  cover/character panel and tab icon, with independent toggles and a local custom-image path.
- **Firefox and Chromium:** both are included in the headless test matrix on Windows and Linux CI.
  Chrome uses the Chromium engine; Edge is a secondary compatibility target.

| Configuration | Local history |
| --- | --- |
| ![Configuration and dynamic settings](docs/screenshots/configuration.png) | ![Match observations and player timeline](docs/screenshots/history.png) |

[Game & map](docs/screenshots/game.png) · [Console suggestions](docs/screenshots/console.png) ·
[Mutators](docs/screenshots/mutators.png) · [Bots](docs/screenshots/bots.png) ·
[Theme settings](docs/screenshots/appearance.png) · [Light theme](docs/screenshots/light.png) ·
[Mobile example](docs/screenshots/mobile.png)

[Map rotation](docs/screenshots/rotation.png) - [Green theme](docs/screenshots/green.png) -
[Blue theme](docs/screenshots/blue.png)

[Organized configuration](docs/screenshots/section-organization-1440.png) -
[Organize mode](docs/screenshots/section-organization-edit.png) -
[Mobile folders](docs/screenshots/section-organization-390.png)

[Player controls](docs/screenshots/players.png) - [Readable console](docs/screenshots/console-readable.png) -
[Experimental console](docs/screenshots/console-experimental.png) - [Command picker](docs/screenshots/command-picker.png) -
[Output interpretation notes](docs/screenshots/command-output-notes.png)

All examples use **synthetic data**, rendered by the included demo. No private-server screenshots,
credentials or real player records are included.

### Organizing configuration sections

In **Configuration & maps**, choose **Organize sections**. Create folders, then
drag section handles into a folder or before another section. Folder selectors
and Up/Down buttons provide keyboard and touch alternatives. Give sections optional
display names, reorder or rename folders, and choose **Done organizing** when finished.
Folders remember whether they are expanded. Removing a folder returns its sections
to Ungrouped; resetting restores the server's labels and order.

Organization changes navigation only. Each section keeps its original form, Save
button, permissions and request parameters. Legacy WebAdmin and other users are
unaffected. New sections appear ungrouped; temporarily unavailable sections retain
their organization for when they return. No heading-name conventions or plugin
layout manifests are required.

Layouts are saved per browser origin (scheme, host and port), WebAdmin path and
game type. A different SSH tunnel port or browser profile has separate storage;
reusing an address for another server reuses that address's layout. Use **Export
layout** and **Import layout** to move layouts between browsers or addresses.
Exports contain section identities, aliases and folders, never configuration
values or credentials. Imports replace organization after confirmation and cannot
add server links or grant access to unavailable sections. Up to 50 folders and
500 remembered sections are supported; import files are limited to 256 KiB.

If browser storage is blocked or full, organization continues within the tab and
a message recommends exporting it. Clearing site data removes saved layouts.

## Install

Download the built `rootframe.htm` from a release. Stop KF, back up
`Web/ServerAdmin/rootframe.htm` outside the Web directory, and replace it with the downloaded
file. Start KF and open its existing `/ServerAdmin/` address. Keep all other stock web files.

**No Node.js or Python installation is needed on the game server for this procedure.**
The [installation guide](docs/INSTALL.md) includes Windows/Linux commands, upgrades, rollback,
an optional checksummed installer, and private SSH access. Container overlays are covered
separately as an advanced deployment option.

## Build and try it

Install Node.js 22 or newer. From the repository root:

```sh
npm run build
npm run preview
```

Open <http://127.0.0.1:8765/ServerAdmin/> for the synthetic demo. It cannot connect to a real game.
The build produces `dist/ServerAdmin/rootframe.htm` and its SHA-256 manifest. Build and preview
use only Node's standard library; `npm ci` is needed for browser tests, not the build.

```sh
npm ci
npx playwright install chromium firefox
npm test
npm run screenshots
npm run package
```

These commands work in Windows PowerShell and Linux shells. Packaging assembles a release
directory with corresponding source, checksums, license, installation tooling and docs.

## Whitelist and game behavior

ModernAdmin changes web presentation files and uses KF's existing handlers and permissions.
It does not modify binaries, script packages, mutators or whitelist logic. Gameplay settings
retain their original consequences: Custom game length disables perk progression, and mutators
have their own eligibility rules. Stock explanatory text remains visible in the forms.

See [compatibility and test evidence](docs/COMPATIBILITY.md) for the distinction between UI
tests, VAC status and actual Steam perk progression. This is not an official whitelist certification.

## Documentation

- [Build tooling and dependency choices](docs/TOOLING.md)
- [Architecture and full feature coverage](docs/ARCHITECTURE.md)
- [Installation, updates and removal](docs/INSTALL.md)
- [Advanced overlay deployment](docs/OVERLAYS.md)
- [Testing and compatibility](docs/COMPATIBILITY.md)
- [Match history, data sources and limits](docs/HISTORY.md)
- [Console research, diagnostics and bot settings](docs/COMMANDS.md)
- [Complete command inventory and verification boundaries](docs/COMMAND-CATALOG.md)
- [Map rotation controls and dragging](docs/ROTATIONS.md)
- [Contributing](CONTRIBUTING.md) · [Publishing releases](docs/RELEASING.md)

## License

Original code and documentation are **GPL-3.0-only**; see [LICENSE](LICENSE). Killing Floor and
its original assets/code belong to their respective owners. This independent community project
does not redistribute game assets and is not affiliated with or endorsed by Tripwire Interactive.
