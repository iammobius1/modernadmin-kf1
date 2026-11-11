# ModernAdmin KF1

A modern, per-instance WebAdmin interface for **Killing Floor 1**, served directly by the game.

**Status: early development.** The first milestone replaces the landing page with map controls,
a player scoreboard and seasonal zed controls. Other administration features still link to the
original pages. It is not yet a complete replacement or a production-tested release.

ModernAdmin uses KF1's existing authenticated WebAdmin handlers. It installs one original HTML
template containing its CSS and JavaScript. There is no separate application server, runtime
Node dependency, CDN, game-package modification, mutator or client download.

## Features in this milestone

- Responsive desktop/mobile layout with keyboard-accessible controls.
- Current map and player scoreboard, refreshed on request.
- Searchable map selection with explicit confirmation before ending a match.
- Regular, Summer, Halloween and Christmas appearance controls for the **next map**.
- Separate display of the configured next-map theme and the active monster collection.
- Existing WebAdmin login and server-enforced administrator permissions.
- Installer with a dry run, checksummed backups, upgrade history and restore support.
- Conventional installations and stopped, persistent filesystem overlays.

Container lifecycle controls and a combined multi-server dashboard are outside this project's
scope. Every running instance serves its own ModernAdmin page. A separate management application
could link to these pages later.

## Whitelist and perk progression

The project changes only WebAdmin presentation files and uses built-in administration actions.
It deliberately leaves the game binaries, script packages, mutators and whitelist logic alone.
This is intended to preserve the installation's existing whitelist/perk behavior; it is **not
an official Tripwire approval or a guarantee about every setting exposed through WebAdmin**.

VAC status and Steam perk progression are different checks. Before a release is described as
live-tested, verify actual perk progress persists after playing and reconnecting. The current
ModernAdmin build has not completed that acceptance test. See [compatibility](docs/COMPATIBILITY.md).

## Try the local demo

Requires Python 3.10 or newer. The preview uses synthetic data and cannot connect to a game server.

```sh
python tools/build.py
python tools/preview.py
```

Open <http://127.0.0.1:8765/ServerAdmin/>. Stop the demo with Ctrl+C.
The demo's map changes and appearance selections affect only its in-memory fixture.

## Install on a game server

Read the complete [installation, upgrade and uninstall procedure](docs/INSTALL.md) first.
This development milestone is for evaluation on an approved test instance, with a backup.

For a conventional Linux installation, with the affected game already stopped:

```sh
python3 tools/build.py
python3 tools/install.py plan \
  --web-root /srv/kf1/Web \
  --backup /srv/kf1-webadmin-backups/modernadmin-first-install

python3 tools/install.py install \
  --web-root /srv/kf1/Web \
  --backup /srv/kf1-webadmin-backups/modernadmin-first-install \
  --server-stopped
```

Use your actual paths and run as the owner of the Web files. The installer does not connect to
servers, stop/start anything, alter UFW, or edit `KillingFloor.ini`.
Start the game yourself, then visit its existing `/ServerAdmin/` address.

## Development and distribution

```sh
python tools/build.py
python -m unittest discover -s tests -v
npm ci
npx playwright install chromium
npm test
python tools/package_release.py
```

Node and Playwright are **development-only** dependencies. The generated `dist/ServerAdmin/rootframe.htm`
contains all runtime assets. The release archive includes the original source, GPL license,
installer and documentation, as well as the built template. No game-owned templates are bundled.

- [Architecture and handler contract](docs/ARCHITECTURE.md)
- [Compatibility and acceptance checklist](docs/COMPATIBILITY.md)
- [Roadmap](docs/ROADMAP.md)
- [GitHub publishing and release procedure](docs/RELEASING.md)
- [Contributing](CONTRIBUTING.md)

## License

Original ModernAdmin code and documentation are licensed under **GPL-3.0-only**. See [LICENSE](LICENSE).
Killing Floor and its original assets/code belong to their respective owners and are not relicensed
or redistributed by this project. This is an independent community project, not affiliated with
or endorsed by Tripwire Interactive.
