# Changelog

## 0.8.0-dev - unreleased

- Align the grouping editor's textboxes, dropdowns and buttons. Keep display-name
  and folder fields together on narrow screens; add mobile editor screenshots.

- Added optional configuration-navigation folders, section aliases, ordering,
  collapse memory, drag handles, keyboard/touch alternatives, and JSON import/export/reset.
- Stored per browser origin, WebAdmin path and game type. Unknown sections remain
  ungrouped; missing sections keep their preferences without becoming new links.
- Preserved stock form submissions, permissions and legacy WebAdmin behavior.
  No gameplay package changes, per-plugin mappings or additional runtime dependencies.
- Added bounded import validation, inert text rendering and tab-local fallback
  for unavailable storage, including quota failures with an older saved layout.
- Added synthetic desktop/mobile screenshots and browser/unit coverage.

- Render stock PlayInfo settings in ordered rows with aligned labels, controls and
  help; keep the same sequence on mobile instead of wrapping into unrelated columns.
- Show registered class identities beside mutators sharing a display name,
  including accessible names. Keep distinct classes selectable; omit exact repeats.

- Preserve plugin-supplied PlayInfo descriptions as generic field help and hover
  text, including checkbox fields and stock nonbreaking-space encoding.

- Validated 21 config/globalconfig properties with immediate readback, normal map travel and process
  restart, restoring original INI files and map after dedicated-server trials.
- Confirmed Summer/Halloween collections, stock chat, pause/unpause and the WebAdmin pause-gate bypass.
- Expanded operator suggestions from 15 to 82; retained 1,378 catalog records with explicit lifecycle
  limits, URL precedence, default/live distinctions and absent voting-handler observations.
- Traced Linux server and Windows client command dispatch; tested eight informational invocations
  and separated 226 WebAdmin spectator property reads from real-player administration.
- Added a sanitized command validation ledger and evidence regression tests.

## 0.7.0-dev

- Separated command execution evidence, semantic evidence, tested conditions, effects and WebAdmin usefulness.
- Retained the complete research inventory while limiting normal suggestions/Insert to 13 useful readouts
  and two seasonal controls with recorded lifecycle evidence; moved generic queries into a research section.
- Added independent product-scope, execution and meaning filters, per-entry source/limit details and
  explicit promotion criteria. Response-tested defaults and risky commands cannot promote themselves.

## 0.6.1-dev - unreleased

- Added descriptive hover tooltips and accessible descriptions to configuration section tabs,
  including Maps, Chat, Game, voting, Sandbox, Server, access policies and restart controls.

## 0.6.0-dev - unreleased

- Added a searchable 1,317-entry command inventory from native dispatcher and published script research,
  including excluded/client-only commands with evidence labels and 717 verified read queries.
- Added a class/property read builder, with syntax checks and insert-without-execution behavior.
- Added persistent Raw / Readable console modes; distinguish defaults from objects, explain recognized
  properties and difficulty values, and retain unknown output without guessing its origin.
- Separated player moderation from minimum-player controls and their submitted fields; global Refresh
  now refreshes the visible player roster, with confirmation before discarding selections.
- Added action tooltips and verified both chat/command selections persist across fresh loads.
- Embedded the catalog as gzip data using built-in Node/browser APIs; no added dependency or service.
- Expanded Firefox/Chromium tests and synthetic screenshots.

## 0.5.0-dev - unreleased

- Fixed console command-library initialization after fresh loads and restored selections.
- Added persistent filters for shared WebAdmin replies, with an explanation of diagnostic output.
- Made map drags/arrows local drafts with explicit apply, discard, conflict checks and no uncertain retries.
- Reduced a complete diagnostic sample from 35 to 25 requests; added exact difficulty labels.
- Added optional installed-game icon, cover/character art and favicon with independent browser preferences.
- Added a dependency-free, cross-platform asset preparation helper; no proprietary assets are distributed.
- Expanded both-browser regression coverage and refreshed synthetic screenshots.

## 0.4.0-dev - unreleased

- Fixed polling paused by the refresh dropdown and removed disabled-control flashing during reads.
- Preserve unchanged map options and scoreboard nodes; recover game selection after failed previews.
- Added labeled configuration sections, active tabs, rotation action explanations and group dragging.
- Added keyboard/range/multiple selection while retaining stock repeated-field action payloads.
- Added 13 contrast-checked themes with a saturated red default and preserved custom colors.
- Expanded console keyword suggestions and added on-demand read-only match diagnostics.
- Documented native/script research, bot-fill semantics, progression-sensitive commands and server-side history options.

## 0.3.0-dev - unreleased

- Replaced decorative stock layouts with compact labeled forms, mutator groups and bot rosters.
- Added page-specific headings and one structured message for unavailable/denied handlers.
- Combined game/map/optional appearance changes into one session-load workflow.
- Added command reference, keyboard completion, output filtering and transient recall.
- Added opt-in match/player observations, cash/score, timelines, JSON export and optional game clock.
- Added black/red, light and high-contrast themes with validated custom colors.
- Expanded Firefox/Chromium behavior, mobile layout and contrast checks; refreshed screenshots.

## 0.2.0-dev - unreleased

- Added all stock WebAdmin feature groups through a sanitized form/menu adapter.
- Added console/chat, optional asynchronous refresh and bounded opt-in browser history.
- Preserved hidden fields, multi-selects and clicked-button payloads; repaired legacy table
  form ownership across browser engines.
- Fixed UWeb POST compatibility by omitting the modern charset suffix.
- Consolidated build, preview, installation, packaging and tests on Node; removed Python.
- Expanded headless Firefox/Chromium tests and Windows/Linux CI.
- Added synthetic screenshots and standard single-install community instructions.
- Deployed on a private Linux KF instance; tested Christmas/regular settings across map changes.
- Advanced account actions and actual Steam perk progression still require live acceptance.

## 0.1.0-dev - unreleased

- Initial UI shell, map/scoreboard/seasonal controls and stock-page fallback links.
- Backup/restore installer, GPL-3.0-only license and synthetic fixtures.
