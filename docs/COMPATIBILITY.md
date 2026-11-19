# Compatibility and acceptance

| Area | Verified |
| --- | --- |
| Dedicated server | Linux KF1 1.0.6.5, Steam build 1074382, stock English WebAdmin. |
| WebAdmin | Firefox and Chromium authenticated, read stock forms and submitted settings. The season selector changed the active collection after normal map travel. Rotation edits persisted after saving. |
| Browser coverage | Stock routes, PlayInfo forms, console and chat, keyboard and drag-and-drop controls, error handling, and retention of unsaved edits during refresh. |
| Configuration organizer | Browser-local folder and label changes preserve the server’s section identities and save payloads. Alignment was checked from 320 to 1440 pixels with long labels. |
| Installer | Plan, install, upgrade, restore, backup validation and path checks. Linux tests also cover ownership and Unix modes. |

The [command catalog](COMMAND-CATALOG.md) describes the evidence for each command. A successful read, a visible change during a match, and a change that survives map travel are separate results. Screenshot examples use synthetic fixtures.

## Coverage limits

Advanced account handlers were exercised with fixtures. Steam perk persistence, localized or customized WebAdmin skins, and installation on a running Windows game server still need independent verification. Chromium coverage includes the shared engine used by Chrome and Edge. Testing on each branded browser remains separate.
