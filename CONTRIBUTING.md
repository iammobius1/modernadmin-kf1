# Contributing

ModernAdmin KF1 is an independent GPL-3.0-only community project. Contributions must be compatible
with that license. Please discuss major changes before implementing them.

Use Python 3.10+ and a current Node LTS for development. Build the template, run Python tests,
install the locked dev dependencies with `npm ci`, install Playwright Chromium, and run `npm test`.
The demo and tests use synthetic data only. If using locally installed Edge on Windows:

```powershell
$env:PW_CHANNEL='msedge'
npm test
```

Keep server/player strings as text. Never insert handler HTML directly into the application DOM.
Preserve server-enforced permissions; hiding a button is not authorization. Mutation requests
must be explicit, serialized, validated and never automatically retried. Do not add runtime CDNs.

Keep installation/upgrade/restore documentation current. Tests for installer changes should
demonstrate backup integrity and refusal to overwrite unrelated or externally modified files.

Do not contribute proprietary game assets, copied game-source implementations, production
configs, credentials, IP/player lists or raw console captures. Describe reproduction steps
using synthetic values. A public bug report must not include administrator passwords.

Only a server owner can authorize live testing. Record what was actually verified and distinguish
local fixture tests, underlying command tests, live UI tests, VAC status and perk progression.
