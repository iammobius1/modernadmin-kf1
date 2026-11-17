# Using ModernAdmin

[Install](INSTALL.md) · [Screenshots](SCREENSHOTS.md) · [Troubleshooting](INSTALL.md#troubleshooting)

## Match and players

Stage the game type, map and optional seasonal selection on **Game & map**, then
apply them together. Seasonal selection here affects the next map; diagnostics
distinguish the active collection from the configured choice.

Use **Players** for selected-player kick/ban actions. Minimum players controls
bot filling, not a minimum number of humans required to start;
[bot behavior](COMMANDS.md) has the details. Mutator choices retain stock
exclusivity groups and progression consequences.

## Console & chat

| Category | Intended use |
| --- | --- |
| Server administration | Everyday announcements, pause, capacity, tick rate and match/player readouts |
| Whitelist-compatible | Reviewed stock reads and controls |
| Experimental | Headless controls and diagnostics that may restrict progression until map change or restart |

Select a command to preview its syntax; **Insert command** fills the input.
**Send executes immediately without confirmation.** Categories filter suggestions;
they do not grant permissions or validate commands typed manually.

Chat/command mode, category, output format and filters are remembered per address.
Command text is not stored. Filters can show all output, hide WebAdmin replies or
show replies only. **Readable** explains recognized values; **Raw** preserves the
server output. Technical notes explain ambiguous fields and translation limits.

[Command help](COMMANDS.md) · [Research catalog](COMMAND-CATALOG.md) ·
[Classification decisions](COMMAND-DECISIONS.md) · [Audit](COMMAND-AUDIT.md) ·
[Presentation coverage](COMMAND-PRESENTATION.md)

## Organize configuration sections

1. Open **Configuration & maps → Organize sections**.
2. Create folders and drag section handles into them or before other sections.
   Folder selectors and Up/Down buttons also work with keyboard or touch.
3. Optionally rename sections/folders, then choose **Done organizing**.

This changes navigation only. Sections keep their original forms, save actions,
permissions and request parameters. It works with any section the server exposes,
without per-mod mappings.

| Action | Result |
| --- | --- |
| Collapse a folder | Remember its state locally. |
| Remove a folder | Return its sections to Ungrouped. |
| Reset | Restore server labels/order. |
| Add/remove server sections | New sections appear ungrouped; missing sections retain their saved organization if they return. |
| Export / import layout | Transfer folders, aliases and identities; never settings values or credentials. Import replaces organization after confirmation. |

Layouts belong to the browser origin (scheme, host, port), WebAdmin path and game
type. Another tunnel port/browser has separate storage; reusing an address reuses
its layout. Limits: 50 folders, 500 remembered sections, 256 KiB per import.
Imports cannot add server links or grant access. If storage is unavailable,
changes last for the tab and can still be exported.

## Rotations, refresh and history

| Feature | Behavior |
| --- | --- |
| Map rotation | Drag/reorder locally, then explicitly **Apply & save** or **Apply & use**. [Rotation guide](ROTATIONS.md). |
| Background refresh | Update values without a document reload; pause for edits, hidden tabs and dialogs; back off after failures. |
| Local history | Opt in to count samples and/or match/player observations. Records include join/leave sightings and last-seen stats, not guaranteed final results. |
| Game-clock sampling | Optional read-only console query for observed match timing. |
| Export / clear history | Manage bounded records in this browser. Closing/hiding the observer leaves gaps. [History and data sources](HISTORY.md). |

## Appearance

Choose a preset or custom background, foreground and accent colors. Contrast
checks cover text, buttons and focus indicators. KF icon, cover/characters and
tab icon have separate toggles; missing assets fall back to a plain layout.

[Artwork setup and file locations](ARTWORK.md). Clearing browser site data removes
saved appearance, layout and history.
