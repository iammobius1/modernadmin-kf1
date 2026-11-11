# ModernAdmin KF1

A modern WebAdmin interface for **Killing Floor 1**, served directly by your game server.
Manage a single KF installation through its existing WebAdmin address and administrator login.
No additional web service, game package, mutator, or client download is required.

![ModernAdmin overview with map controls, seasonal zeds and a player scoreboard](docs/screenshots/overview.png)

## Features

- **Live session:** map and game-type controls, scoreboard, players, kicking/banning, bots and mutators.
- **Configuration:** map rotations, every settings category exposed by the server, IP/ID access
  policies, voting configurations and level restarts.
- **Administration:** accounts, groups, memberships and privileges when the server exposes
  stock advanced administration. ModernAdmin does not change the access-control mode.
- **Console and chat:** recent server output, announcements and explicit console commands.
- **Seasonal zeds:** select regular, Summer, Halloween or Christmas appearances for the next map;
  see the configured theme separately from the active collection.
- **Optional background refresh:** update session values without reloading the page. Polling
  pauses for edits, hidden tabs and confirmation dialogs, and backs off after failures.
- **Optional local history:** map and scoreboard-count samples, with a chart, a 300-sample /
  seven-day limit, and a clear button. Passwords, player identities, chat, commands and form
  values are never stored by this feature.
- **Firefox and Chromium:** both are included in the headless test matrix on Windows and Linux CI.
  Chrome uses the Chromium engine; Edge is a secondary compatibility target.

| Configuration | Local history |
| --- | --- |
| ![Configuration and dynamic settings](docs/screenshots/configuration.png) | ![Local scoreboard-count history](docs/screenshots/history.png) |

[Console example](docs/screenshots/console.png) · [Mobile example](docs/screenshots/mobile.png)

All examples use **synthetic data**, rendered by the included demo. No private-server screenshots,
credentials or real player records are included.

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
- [Contributing](CONTRIBUTING.md) · [Publishing releases](docs/RELEASING.md)

## License

Original code and documentation are **GPL-3.0-only**; see [LICENSE](LICENSE). Killing Floor and
its original assets/code belong to their respective owners. This independent community project
does not redistribute game assets and is not affiliated with or endorsed by Tripwire Interactive.
