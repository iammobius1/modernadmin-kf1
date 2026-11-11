# Roadmap

## Foundation (implemented locally)

- Single-file template served by the existing game WebAdmin.
- Map selection, scoreboard, seasonal theme controls and original-page fallback links.
- Synthetic demo, browser tests, installer with backup/restore, source-inclusive packaging.

## First live validation (pending authorization)

- UWeb template size/cache behavior and endpoint compatibility on an actual KF instance.
- Real permission boundaries, seasonal readback, persistence and concurrent admin behavior.
- Perk progression acceptance and actual overlay install/restore.

## Complete the user-facing replacement

- Players, kick/ban administration and chat using existing handlers.
- Map rotation and curated game configuration, with explanations of immediate versus
  next-map versus restart-required changes.
- Administrator account/privilege pages without storing credentials in browser storage.
- Accessible navigation, localized-template adapters and clear recovery/error states.

Each feature needs handler research, safe synthetic fixtures and live acceptance evidence.
The current original-page links are transitional; the long-term goal is a complete interface.

## Community release

- Known-compatible builds/platforms and a repeatable install/uninstall smoke test.
- Screenshots from synthetic fixtures, reproducible source-inclusive release archive.
- Tagged preview release, installation feedback and compatibility reports.

Container control, OS monitoring, unified dashboards and standalone hosting remain outside
this project's scope. Those belong in a separate application if desired.
