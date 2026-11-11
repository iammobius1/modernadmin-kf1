# Contributing

ModernAdmin KF1 is an independent GPL-3.0-only project. Contributions must be compatible with
that license. Discuss major changes before implementing them.

Use Node.js 22+ on Windows or Linux:

```sh
npm ci
npx playwright install chromium firefox
npm run build
npm test
npm run screenshots
```

Linux CI installs browser system dependencies with `npx playwright install --with-deps chromium firefox`.
Build/preview/install tools use Node's standard library. Playwright is the only direct development
dependency. No Python, frontend framework, transpiler or runtime CDN is needed.

`npm run preview` runs a synthetic demo at http://127.0.0.1:8765/ServerAdmin/.
Screenshots use the same fixtures; review the images before committing. Default tests do not
rewrite them. The default browser matrix is Firefox and Chromium. For branded smoke checks,
set `PW_CHANNEL=chrome` or `PW_CHANNEL=msedge` and run the chromium project with a locally
installed browser; this is optional, not part of the clean CI environment.

Never insert raw handler HTML. Reconstruct allowed controls and render server/player strings
as text. Preserve server permissions, form names/values, submitter semantics and exact legacy
POST encoding. Mutations must be explicit, serialized and never automatically retried.

Keep installation/upgrade/restore instructions and tests current. Installer tests should
demonstrate backup integrity and refusal to overwrite unrelated or externally modified files.
Assume a standard contained single-server installation; overlays belong in advanced docs.

Do not contribute proprietary assets, copied game-source implementations, real configurations,
credentials, IP/player lists or raw console captures. Only a server owner can authorize live
testing. Distinguish fixtures, live UI behavior, VAC flags and actual perk progression.
