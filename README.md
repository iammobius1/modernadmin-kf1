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

| Task | How it works |
| --- | --- |
| Prepare a map rotation | Shift-click a range of maps and drag them into order. **Apply & save** writes the rotation. **Apply & use** also selects it for future map cycling. The current match continues. [Rotation guide](docs/ROTATIONS.md) |
| Organize mutator settings | Under **Configuration & maps → Organize sections**, group sections into folders or rename them for easier navigation. Export the layout to reuse it in another browser. [User guide](docs/USAGE.md) |
| Send a console command | Pick a command to inspect its syntax. **Insert command** puts it in the input for editing. **Send** executes it. Switch between raw output and readable explanations. [Command help](docs/COMMANDS.md) |
| Follow a match | Enable background refresh while the page is open. Local history records the player and match samples that browser actually observed. [History and export](docs/HISTORY.md) |

The screenshots use sample data. The optional in-game logo and character artwork come from your own installation. [Screenshot gallery](docs/SCREENSHOTS.md) · [Artwork paths](docs/ARTWORK.md)

[Contributing](CONTRIBUTING.md) · [Browser compatibility](docs/COMPATIBILITY.md) · [GPL-3.0-only](LICENSE)
