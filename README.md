# ModernAdmin KF1

A replacement WebAdmin interface for **Killing Floor 1**, served by the game
server at its existing address and login. No extra web service or client mod.

[Install](docs/INSTALL.md) · [Screenshots](docs/SCREENSHOTS.md) ·
[User guide](docs/USAGE.md) · [Contribute](CONTRIBUTING.md)

![ModernAdmin overview with session diagnostics and players](docs/screenshots/overview.png)

## What you can manage

| Area | Controls |
| --- | --- |
| Match | Stage game, map and seasonal zeds together; load once. Read wave, trader and tick-rate diagnostics. |
| Players | Kick/ban, capacity, bots and mutators. |
| Configuration | Server settings, voting, access policies and map rotations. Organize sections into browser-saved folders. |
| Console & chat | Searchable commands, autocomplete, raw/readable output and filters. |
| History | Optional local match/player observations, timelines and export. |
| Appearance | 13 themes, custom colors with contrast checks, optional installed KF artwork. |
| Accounts | Users, groups and privileges when stock advanced administration is enabled. |

Optional background refresh updates values without reloading the page and pauses
while you edit. Firefox and Chromium are tested; Edge is a secondary target.

| Organized settings | Console |
| --- | --- |
| ![Configuration sections grouped into folders](docs/screenshots/section-organization-1440.png) | ![Searchable console commands](docs/screenshots/command-picker.png) |

[More examples: mobile, history, map rotation and themes →](docs/SCREENSHOTS.md)
All screenshots use synthetic data.

## Build and install

Requires **Node.js 22+ on the build machine**. Build uses only its standard library:

```sh
npm run build
```

1. Stop KF and back up `Web/ServerAdmin/rootframe.htm` **outside Web**.
2. Replace it with `dist/ServerAdmin/rootframe.htm`. Keep all other stock Web files.
3. Start KF and open its existing `/ServerAdmin/` address.

The game server needs no Node.js or Python. See [installation](docs/INSTALL.md)
for Windows/Linux commands, checksum checks, upgrades, rollback and SSH access.

To try the synthetic preview without a game server:

```sh
npm run preview
```

Open <http://127.0.0.1:8765/ServerAdmin/>. In Windows PowerShell, use `npm.cmd`
instead of `npm` if execution policy blocks `npm.ps1`.

## Behavior and storage

- Existing KF handlers and permissions remain authoritative. Gameplay settings
  and mutators keep their normal progression consequences.
- Console **Experimental** commands carry a persistent warning: some can restrict
  progression until map change or process restart. **Send** executes immediately.
- History, layout and appearance preferences are browser-local. History covers
  observed samples, not guaranteed final match results.
- KF artwork is optional, prepared from your installed game into `Web/images/`.
  It is not included in source or releases. [Artwork paths and setup](docs/ARTWORK.md).

## Develop

```sh
npm ci
npx playwright install chromium firefox
npm test
npm run screenshots
npm run package
```

Screenshots cover the current UI using synthetic fixtures. Packaging produces a
source-inclusive release directory and refuses to overwrite an existing one.

| Reference | Contents |
| --- | --- |
| [User guide](docs/USAGE.md) | Console, section folders, history, rotations and appearance |
| [Tooling](docs/TOOLING.md) · [Architecture](docs/ARCHITECTURE.md) | Dependencies, build and stock handler integration |
| [Compatibility](docs/COMPATIBILITY.md) | Test coverage and limits of live acceptance |
| [Command reference](docs/COMMANDS.md) | Syntax, diagnostics and output interpretation |
| [Overlay installs](docs/OVERLAYS.md) · [Releases](docs/RELEASING.md) | Optional deployment layouts and packaging |

Original code and documentation: [GPL-3.0-only](LICENSE). KF assets belong to
their owners. This is an independent project, not endorsed by Tripwire Interactive.
