# ModernAdmin screenshots

Rendered from the current source with synthetic data. No real server/player data
or proprietary KF artwork is included. Click an image for full size.

| Overview | Console |
| --- | --- |
| [![Session overview](screenshots/overview.png)](screenshots/overview.png) | [![Command picker](screenshots/command-picker.png)](screenshots/command-picker.png) |

| Configuration folders | Match history |
| --- | --- |
| [![Organized sections](screenshots/section-organization-1440.png)](screenshots/section-organization-1440.png) | [![Local match observations](screenshots/history.png)](screenshots/history.png) |

| Map rotation | Settings layout |
| --- | --- |
| [![Map rotation editor](screenshots/rotation.png)](screenshots/rotation.png) | [![Ordered plugin fields](screenshots/plugin-settings-1440.png)](screenshots/plugin-settings-1440.png) |

## More views

| Area | Examples |
| --- | --- |
| Match | [Game & map](screenshots/game.png), [players](screenshots/players.png), [bots](screenshots/bots.png) |
| Configuration | [Settings](screenshots/configuration.png), [organize mode](screenshots/section-organization-edit.png), [mutators](screenshots/mutators.png), [same-name mutators](screenshots/mutator-identities.png) |
| Console | [Autocomplete](screenshots/console.png), [readable output](screenshots/console-readable.png), [compatible commands](screenshots/console-compatible.png), [experimental](screenshots/console-experimental.png), [output notes](screenshots/command-output-notes.png) |
| Appearance | [Theme controls](screenshots/appearance.png), [light](screenshots/light.png), [green](screenshots/green.png), [blue](screenshots/blue.png) |
| Mobile | [Game & map](screenshots/mobile.png), [folders](screenshots/section-organization-390.png), [organize mode](screenshots/section-organization-edit-390.png), [plugin settings](screenshots/plugin-settings-390.png) |

## Regenerate

From the repository root, with Node.js 22+:

```sh
npm ci
npx playwright install chromium
npm run screenshots
```

The command builds the UI, starts the local synthetic preview and runs the main
gallery, settings-layout and section-organization captures in headless Chromium.
It writes all 26 PNGs to `docs/screenshots/`. In PowerShell, use `npm.cmd` and
`npx.cmd` if execution policy blocks the script shims.

For browser coverage, run `npm test` with both Chromium and Firefox installed.
See [compatibility](COMPATIBILITY.md) for what synthetic tests establish.
