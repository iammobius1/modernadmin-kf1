# ModernAdmin for Killing Floor 1

Replace KF1's stock WebAdmin interface at its existing address and login. Stage map, game type and seasonal zeds in one change, edit rotations, manage players, or send commands with autocomplete. The game server serves the interface itself.

![ModernAdmin showing the session overview, diagnostics and player list](docs/screenshots/overview.png)

## Install

1. From this checkout, run `npm run build` with **Node.js 22+** on your build machine.
2. Stop KF and back up `Web/ServerAdmin/rootframe.htm` **outside the Web directory**. Copy `dist/ServerAdmin/rootframe.htm` over the original.
3. Start KF and open `/ServerAdmin/` as usual. To roll back, stop KF and restore the original template.

The server needs working stock WebAdmin and its other stock templates. Node.js is only needed on the build machine. You can also run `npm run preview` locally and open `http://127.0.0.1:8765/ServerAdmin/` to try it with sample data. [Windows and Linux installation](docs/INSTALL.md)

## In the browser

| Organize configuration sections | Find a console command |
| --- | --- |
| ![Configuration folder editor](docs/screenshots/section-organization-edit.png) | ![Searchable command picker](docs/screenshots/command-picker.png) |

Enable background refresh to update live values between edits. Match and player history records what the open browser observes. History, folders and themes are stored in that browser. Optional KF logo and character artwork comes from your game installation. [User guide](docs/USAGE.md) · [Screenshot gallery](docs/SCREENSHOTS.md) · [Artwork paths](docs/ARTWORK.md)

[Contributing](CONTRIBUTING.md) · [Browser compatibility](docs/COMPATIBILITY.md) · [GPL-3.0-only](LICENSE)
