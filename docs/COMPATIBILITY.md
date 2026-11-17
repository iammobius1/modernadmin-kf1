# Compatibility and acceptance

## Grouping editor alignment (2026-11-16)

Removed inherited label/link margins, aligned control baselines and heights, and
paired the display-name/folder fields on narrow screens. Short visible captions
retain the original full accessible names. Storage, navigation and form payloads
are unchanged.

The regression check reproduced the original 15.5px offset, then passed in
Chromium and Firefox at nine widths from 320px to 1440px, including long names.
Existing organizer and settings-layout cases passed in both engines. The
synthetic screenshot run passed 14 Chromium cases and refreshed all examples,
including the new mobile editor view. The full pre-deployment run also passed
unit checks and 272 browser cases; two screenshot-only cases were skipped.
These checks used synthetic data.

## Browser-saved section organization (2026-11-15)

The configuration menu can be organized into local folders with aliases, ordering
and remembered collapse state. Original handler URLs, permissions and form payloads
are retained. No mod-specific layout data or game package changes are required.
Storage is scoped to browser origin, WebAdmin path and game type, not an authenticated
server identifier; changing tunnel ports requires export/import to carry a layout.

Full local regression suite: 89 unit tests passed (two filesystem checks skipped
on Windows), and 270 browser tests passed across Chromium and Firefox (two optional
screenshot-generation cases skipped). Ten organizer cases per engine cover persisted
folders/order/collapse, exact Save payloads after aliasing, native drag-and-drop,
keyboard alternatives, folder removal/reset, export/import, hostile/unknown entries,
missing/new sections, game-type/origin isolation, blocked/full/corrupt storage and
responsive layouts. Three unit tests cover identity, reconciliation and validation.
Firefox initially crashed in the process sandbox before opening a page; the complete
suite passed outside that sandbox. A focused screenshot run produced desktop,
mobile and editing examples using synthetic data. No live deployment or live-server
acceptance was performed during that development pass.

The user subsequently authorized deployment to offsite private and
private-experimental (2026-11-15 local / 2026-11-16 UTC). Both instances were
verified empty, backed up and restarted once. Their prior maps (Offices and
Hellride) were restored; authenticated HTTP responses matched the tested build
SHA256 5abd4d9a89d4853b989f5e74807fc06100dffbd1ee3daa6e3ceae909d35c1c46.
Configuration hashes were unchanged, and other containers were not restarted.
Live acceptance verified deployment and served bytes; browser interaction
coverage remains the synthetic Chromium/Firefox suite described above.


## Generic settings layout and mutator identities (2026-11-14)

PlayInfo forms now retain the handler's field order in a vertical list. Desktop
rows align label, control and description; narrower screens move descriptions
below the label/control pair. No mod names or property names drive the layout.
Mutators with matching labels show their registered class identities as visible
text and accessible names. Exact repeated choices are omitted; different classes
remain separately selectable and retain their original submission payloads.

All 63 selected browser cases passed in Chromium and Firefox (126 total), covering
stock forms, generic plugin saves, moderation, layout and duplicate identities.
The final accessible-name change passed four focused browser cases. Unit tests:
86 passed, two platform-specific skips. Firefox initially crashed before opening
pages inside the sandbox; the complete Firefox selection passed outside it.
No live requests or deployment were performed for this UI change.

Synthetic examples: [desktop settings](screenshots/plugin-settings-1440.png),
[mobile settings](screenshots/plugin-settings-390.png), and
[mutator identities](screenshots/mutator-identities.png).

## Complete catalog disposition audit (2026-11-11)

All 1,378 records now have a final product category, purpose/exclusion reason and
evidence. The suggestions expand to 202 whitelist-compatible and 259 Experimental
full invocations. The catalog shares these decisions, and Insert selects the category
and canonical syntax. Missing decisions fail the build. See [the audit](COMMAND-AUDIT.md).

This pass inspected the supplied script corpus and local pinned Linux disassembly;
it made no real-server requests, mutations or deployment. Historical live observations
remain explicitly separate from static proof and UI tests. No new claim of client
progression or VAC certification is made.

65 Windows unit tests passed; two Unix-only tests skipped. The full headless browser
run exercised 236 runnable tests across Firefox and Chromium: 234 initially passed,
and two old assertions still expected DumpZedSquads to be excluded. Those assertions
were updated to check its full invocation, Experimental selection and absence of a
request on insertion; both passed on rerun. Two screenshot-only cases were intentionally
skipped in that run. The separate synthetic screenshot run passed, and the Experimental
render was visually inspected. Final standalone build: 557,032 bytes. Diff check passed.

## Console categories (2026-11-11)

The console now separates 57 whitelist-compatible suggestions from 44 explicitly
curated Experimental headless commands. Both dropdown and autocomplete use the
selected category. Experimental shows a persistent, accessible inline warning;
console Send no longer opens a confirmation dialog. Category preference persists,
while sent text/history remains in memory. History recall restores its category;
research query insertion selects Experimental. Server permissions are unchanged.

62 Windows unit checks passed; two Unix-only checks skipped. The full browser run
exercised 228 runnable tests across Firefox and Chromium, with 223 initially passing
and five failures in the new category cases. Category-change autocomplete and send-time
history capture were corrected; the reload test was corrected to return to Console
before checking visibility. All 36 category/research cases then passed in both engines,
covering the five failures. Two screenshot-only cases were skipped in the main suite.
The separate synthetic screenshot run passed and includes an Experimental example.
The final build is 331,069 bytes. No deployment or real-server command was performed.

## Dedicated dispatch follow-up (2026-11-11)

All 1,378 records now have a separate stock-route answer, route-specific progression
consequence and yes/no current operator decision. The engine-to-GameInfo script path,
dedicated graph object, log-only diagnostics, nested tokens and standalone-only
level diagnostic guards were resolved from native disassembly and published scripts.
See [the routing report](COMMAND-ROUTING.md) and [every decision](COMMAND-DECISIONS.md).

Twelve informational private-server probes confirmed the active KFGameType receiver,
disabled production debug mode, URL parser output and the earlier missing replies.
Map, player count and INI hash stayed unchanged. No gameplay mutations, restart or
deployment took place. Static conclusions are not relabeled as successful live tests.

Windows: 60 unit checks passed, two Unix-only checks skipped; build passed at 311,028
bytes. All 28 focused catalog/console/player/tooltip cases passed in headless Firefox
and Chromium against synthetic fixtures. The wider suite was not repeated for this
follow-up. No saved-client-progression or Valve enforcement result is inferred.

## Catalog progression pass (2026-11-11)

All 1,378 entries now carry a separate static progression assessment. This pass
used local reference artifacts only; it did not execute game commands or deploy
the updated UI. The earlier live evidence below is retained, not upgraded to a
progression test. See [the review](COMMAND-PROGRESSION.md).

Local Windows validation: 55 unit tests passed; two Unix-only tests skipped.
Firefox passed all 109 runnable browser cases (one screenshot-generation case
skipped). Firefox crashed at page creation under the execution sandbox; the same
suite passed outside it against the local synthetic preview. Chromium exercised
the full suite; a new confirmation test initially omitted navigation to Game & map.
After correcting that test setup, all 13 research cases passed on rerun, completing
coverage of all 109 runnable Chromium cases. The sandboxed rerun stalled at shutdown;
the same targeted run completed successfully outside the sandbox. Its screenshot case
was also skipped.
No game-state or client-progression assertion is inferred from these browser tests.

## Recorded evidence

| Area | Evidence |
| --- | --- |
| Live reference | KF1 Linux dedicated v1.0.6.5 / Steam build 1074382, stock English WebAdmin |
| Host / deployment | Ubuntu 24.04, one private rootless Podman instance, per-instance web overlay |
| Live browser checks | Headless Firefox and Chromium: authentication, overview, native handler forms, no JS errors |
| Live changing actions | Firefox: save Christmas setting, normal map travel, confirm active Christmas collection, restore regular setting and original map through the stock-form adapter |
| A2S observation | Zero players before changing actions; VAC flag true throughout the reversible test |
| Other instances | Three other KF containers retained their IDs, start times and PIDs |
| Stock advanced accounts | Fixture-tested; unavailable in this live server's existing access-control configuration |
| Windows local tests | 0.7: 49 unit checks passed, 2 Unix checks skipped; 102 relevant Firefox/Chromium cases passed. Prior 0.6 coverage: 210 distinct successful browser cases across full/targeted runs; 2 deliberate screenshot skips |
| Linux local checks | All 51 unit checks passed under Ubuntu WSL, including Unix ownership/mode, symlinks, artwork preparation, theme contrast, evidence classification and readable-output parsing |
| Windows/Linux CI | Both platforms configured for unit tests and Firefox/Chromium; remote CI execution still pending |
| Branded Chrome/Edge | Chromium engine coverage; not a claim of testing every branded release |
| Steam perk progression | Not yet verified after UI installation |
| Windows game server / other skins or localizations | Not yet verified |

Live UI checks occurred on 2026-11-10 local time (2026-11-11 UTC). They exercised the built
template through the real UWeb server, including its size/cache behavior and exact form encoding.
The test restored the original regular-zed setting and map. No other instance was deployed or
restarted. Server credentials and live captures are excluded from this repository.

The WSL smoke test used its existing Node 18 installation; Node 22+ remains the documented
development baseline and CI version. Browser tests ran on Windows; Linux browser CI is pending.
The two screenshot-generation cases are deliberately skipped by the normal test command and
run separately with `npm run screenshots`.

The 0.3 layout was additionally previewed against actual private-server handler responses in
Firefox and Chromium, including bots, mutators, settings and unavailable account pages. The
elapsed-time read-only console query was verified against the active live game object. This
does not turn fixture coverage of every administrator action into live mutation coverage.

The 0.3 build was then installed on that empty private instance and served by UWeb itself.
Firefox acceptance verified one travel request applied Christmas appearance plus BioticsLab;
one further travel restored the original regular appearance and WestLondon. No separate reload
occurred for the appearance selection. Both browser engines loaded the deployed handler pages
without JavaScript errors. The other three containers remained untouched. Game-type-changing
travel is covered by source inspection and fixtures; the live test retained stock KFGameType.

The 0.4 revision adds regression coverage for selecting polling after a map change, preserved
DOM nodes and enabled controls during reads, labeled/active configuration navigation, map-group
selection and dragging, canceled drops, diagnostic parsing and all 13 theme presets. Twenty-eight
distinct read queries were checked on the private server, along with static executable and
script-package inspection. All eleven diagnostic values parsed in Firefox and Chromium against
actual UWeb responses. New map-list mutations are fixture-tested, not live rotation edits.
The private UI deployment retained the prior configuration bytes and restored its current map
after restart. The three public instances were unchanged. Fresh synthetic screenshots include
rotation controls, complete diagnostics and additional theme examples.

The 0.5 revision fixes fresh-load console suggestions and adds persistent output filters, local
rotation drafts with explicit apply, conflict/failure handling, named difficulty values and optional
installed-game artwork. A full diagnostic read is now 25 requests rather than 35. The first full
browser run passed 190 cases and caught two command-recall regressions (one per engine); the fix
then passed all 10 relevant console checks, completing coverage of 192 distinct cases. Screenshots
were regenerated separately with synthetic data. WSL tests used the existing Node 18 environment;
the documented supported development baseline remains Node 22+.

The owner-authorized private rotation restoration exercised the new draft/apply path against the
real stock handler: one queued Down operation and one Save restored all 41 maps to the matching
public configurations, without map travel. The live working list had diverged while the saved
configuration already matched. A private config backup preceded that restoration. Subsequent UI
deployment preserved those config bytes, restarted only the empty private instance, and restored
its previous map. Both engines verified the deployed template checksum, 12 native handler pages,
all 11 diagnostic readings and successful decoding of the prepared KF1 icon and cover. Live samples
took approximately 3.3 and 3.5 seconds through the SSH tunnel; this is a measurement, not a latency
guarantee. No JavaScript errors were observed. Multi-map add/remove and concurrent-edit failures
remain fixture-tested; only the requested reorder was applied live. Proprietary artwork and private
screenshots remain outside this repository.

VAC being enabled does not prove perk progression or whitelist eligibility. No Tripwire
certification is claimed. Existing server modifications are outside this UI's compatibility claim.

The 0.6 command audit indexed 3,763 published script files and 30 named native dispatcher symbols
(including thunks), then performed 724 audited read attempts covering 721 unique queries on the
private instance. The UI exposes 717 small verified reads and records the rest as unavailable,
unconfirmed or large-output references. Large OBJ CLASSES/LINKERS results temporarily slowed the
shared console until short reads rolled them out of its buffer. No cheat, spawn, arbitrary property
write, recording or debug/stress commands were trialed. The private INI and native executable hashes
matched their pre-research values; a default cheats-used flag on an empty server is not a live-player
perk test. See the [complete inventory](COMMAND-CATALOG.md) for source evidence and coverage limits.

Both browsers previewed the 0.6 UI against twelve real handler pages, loaded all 1,317 catalog entries,
verified readable output and remembered command mode, and sampled all eleven diagnostic readings.
Player controls appeared in the correct groups, with no redundant player Refresh control, orphaned
submit buttons or missing button tooltips on those pages. Diagnostics took approximately 3.2 seconds
in that preview. Numeric Kick/Ban/Session payload separation is tested in fixtures; no real player was
kicked or banned for this audit. The query builder and reference-only restrictions are browser-tested.

The final 0.6 build was deployed to the empty private instance and then rechecked through UWeb itself
in Firefox and Chromium: the served checksum matched the local build, all catalog entries decoded,
all eleven diagnostic values parsed, and no JavaScript errors occurred on the twelve checked pages.
The restart restored KF-Deck16, preserved the private configuration byte-for-byte and left all three
public container identities, PIDs and start times unchanged. The A2S VAC flag remained true. Fresh
synthetic screenshots demonstrate the player groups, readable console and searchable catalog.

The 0.6.1 follow-up adds configuration-tab descriptions. Four existing navigation/tooltip browser
checks passed, and Firefox/Chromium verified hover titles and accessible descriptions on all ten
actual private-server configuration tabs. The private-only deployment preserved configuration and
restored the same map; public instances were unchanged.

The 0.7 catalog reclassifies existing evidence without conducting new gameplay experiments. Tests
verify that a response/default-only observation cannot imply semantic validation or operator promotion,
that expensive/unsafe findings remain excluded, and that controls retain explicit lifecycle and perk-test
limits. Browser checks cover independent evidence filters, the reduced operator suggestions, complete
research access, insert-without-execution behavior and the separate research-query builder. The 102-case
run covers research, console, layout, diagnostics, history, themes and rotation regressions in both engines;
the complete browser suite was not rerun for this classification change.

Firefox and Chromium also verified the 0.7 build against the real private UWeb server, both before
and after deployment: 1,323 catalog records, 15 operator presets, candidate/default-only distinctions,
two lifecycle-tested controls, twelve handler pages and eleven diagnostic readings. No JavaScript
errors were observed. The empty private instance was restarted and returned to KF-Deck16; INI bytes
were unchanged and the three public instances retained their identities, PIDs and start times.

The 0.8 validation pass exercised 21 config/globalconfig settings through immediate readback, normal
map travel and process restart. All original INI files and the original map were restored; public
container identities/PIDs/start times and the native executable remained unchanged. Four seasonal
variants now have active-collection readback across map travel. Stock PAUSE set/cleared Level.Pauser,
including with bAdminCanPause=False; SAY appeared in the shared buffer. Eight exact informational
invocations were probed. Linux server and Windows client dispatch paths were statically inspected.
See [the validation ledger](COMMAND-VALIDATION.md) for the tested conditions and remaining boundaries.

The 0.8 UI passed 104 targeted Chromium/Firefox browser cases, 50 Windows unit tests (two Unix-only
skips), and all 52 unit tests under Linux. Both browsers also checked the final deployed UI checksum,
82 operator presets, 1,378 records, evidence filters, twelve real handler pages and all eleven
diagnostic readings without JavaScript errors. Synthetic community screenshots were regenerated.
The entire browser suite was not rerun for this catalog-focused change.

## Automated coverage

Installer tests cover plan-without-write, install/restore, upgrades, backup corruption, foreign
or edited targets, path boundaries, symlinks, ownership/modes and optional offline overlays.
Unix ownership/mode tests are skipped on Windows and exercised on Linux.

Browser tests cover all stock feature routes, actual form payloads, hidden and multi-valued
fields, malformed table forms, password masking, cancellation, unsaved edits, reset, sanitizer
boundaries, refresh without navigation, draft preservation, hidden/dirty pause, storage limits
and failures, console/chat, authorization errors and failed mutations without retries.
Screenshots are generated only by the explicit screenshot command and use synthetic fixtures.

Fixture coverage establishes the adapter contract; it does not mean every destructive action
was executed on a live server. Account/group permissions, kicking/banning real players and
all configuration combinations require a separately authorized acceptance environment.

## Further live acceptance

1. Test restricted accounts, including advanced users/groups on a server that already enables
   those handlers. Confirm forbidden actions remain forbidden.
2. Check actual client visuals for seasonal settings; all four active collections have now been
   verified across normal map travel.
3. Test concurrent administrators and shared-console ambiguity.
4. With a real Steam client, earn an eligible perk statistic, reconnect/relaunch, and confirm
   progress persists. Check browser eligibility separately from the A2S VAC flag.
5. Validate install/upgrade/restore on conventional Linux and Windows game installations.
6. Check localization and modified stock WebAdmin skins before claiming their support.

Use an empty private instance and explicit owner authorization for live mutations. Back up the
UI and relevant game settings separately, restore both after the trial, and record exact builds
and outcomes. Never publish real configs, credentials or raw player/console captures.

## Private deployment — 2026-11-11, completed catalog

Explicitly authorized deployment installed the 557,032-byte build, SHA-256
`c0106231b9b446273f9e1a245a1ca3e7f39958deb3cc01141681e184dae009d9`.
Live Firefox and Chromium checks verified the exact served build, 202 whitelist-compatible
suggestions, 259 Experimental suggestions, 1,378 catalog records, the Experimental warning
and persisted category selection. No JavaScript errors or mutation requests occurred.
The empty private instance restarted and returned to its previous map; its configuration
and the three public instances were unchanged. This validates deployment and UI behavior,
not runtime execution of every catalog operation.

## Administration shortlist and research UI removal — 2026-11-11

Added Server administration with 27 commands selected from the full 202 compatible
suggestions; Experimental retains 259. New profiles select administration, existing category
preferences survive, and the warning still appears only for Experimental command mode.
Removed the browser catalog, evidence filters, query builder and compressed research payload.
Research evidence and full build-time disposition validation remain in the repository.
The template is 264,042 bytes (previously 557,032).

Validation: 66 unit tests passed, with two Unix-only tests skipped on Windows. All 220 runnable
browser cases passed (110 Chromium, 110 Firefox); two screenshot-only cases are intentionally
skipped in the standard suite. Firefox initially crashed at browserContext.newPage under the
restricted sandbox, before loading the UI; the full Firefox rerun outside it passed. Synthetic
screenshots were regenerated, and the new administration console render was inspected.
This revision is local only; the private server still has the preceding catalog-enabled build.
The screenshot assertion passed and produced the updated artifacts; its sandboxed runner then
stalled during shutdown and was interrupted after capture. No application assertion failed.

## Administration UI deployed privately — 2026-11-11

The owner subsequently authorized deployment of the 264,042-byte build. Live Firefox and
Chromium checks confirmed the exact served SHA-256
`c49f22f95389e095d10b5ded2f913a91c3925f03a295236be97827cabd3c15f4`,
27 administration / 202 compatible / 259 Experimental suggestions, no research UI or loader,
the Experimental warning and category persistence. Zero browser errors or non-read requests.
The private instance was empty before its restart; its previous map was restored, configuration
was byte-identical, and all three public instances retained their container/PID/start-time state.

## Compact command picker — 2026-11-11

Replaced the oversized command dropdown with Browse commands, a search field and a six-row
list (168px, capped at 30vh). Rows and inline autocomplete show short labels. Selecting a row
previews syntax and a brief explanation; technical notes are collapsed. Insert command copies
text without executing it. Keyboard search/down/Enter/Escape and direct-console Tab completion
are covered. Categories and actual command strings are unchanged.

Validation: 68 unit tests passed, two Unix-only skips. 140 Firefox/Chromium regression cases
passed; after the final detail-clearing/history adjustment, 26 focused cases passed again.
Final description edits passed the label tests and screenshot generation. Desktop/mobile picker
bounds, no-send selection/insertion, warning behavior and saved categories were checked.
Synthetic screenshots updated and picker layout visually inspected. Build: 276,197 bytes.
Local build only; no live-server changes or deployment for this revision.

## Compact picker private deployment — 2026-11-11

Subsequently deployed with explicit owner authorization. Live Firefox and Chromium verified
served SHA-256 `4a75e50961e6a9ee6d07359befe7e4939b9bf2262772e29dced16853ff865014`,
all three categories, compact six-row list, plain labels, search, collapsed notes and insertion
without execution. Experimental warning and saved preference checks passed; zero browser errors
or non-read requests. Private instance was empty before restart, previous map restored and
configuration byte-identical. All three public instances retained their process/container state.

## Always-visible command list and denser console — 2026-11-11

Removed Browse commands. Command mode shows the list immediately, including on a fresh load
with a saved command-mode preference. Category changes repopulate it directly. Chat mode hides
command controls. The entry form immediately follows output; category/search share a row and
list/details share columns on desktop, stacking on narrow displays. Output uses 1.4 line spacing
and a responsive 160–280px height instead of 360px. Long help text is collapsed.

The output source remains current_console_log (stock WebAdmin HTML, not process stdout).
consoleText removes script/style, converts BR to newline, reads textContent and converts NBSP;
refreshConsole trims the outer text. Internal blank lines/indentation remain unchanged in Raw.
Readable formatting is optional and separate. No whitespace normalization was introduced.

Validation: 100 relevant Firefox/Chromium browser checks passed, including automatic list
visibility, saved preferences, category changes, entry placement, raw whitespace preservation,
mobile bounds and no-send behavior. Synthetic screenshots regenerated and layout inspected.
Build is 275,822 bytes. Local only; not deployed to private by this change request.

## Denser console private deployment — 2026-11-11 local / 2026-11-12 UTC

Explicitly authorized deployment installed the 275,822-byte template, SHA-256
`afd775bdd7e8f67f3cb2e73afabaf3461827b01268643eb30745736f221b8b2f`.
Live Firefox/Chromium checks confirmed the served hash, automatic list, entry below output,
compact output height, search/insertion, all three categories and warning/preferences.
Zero JavaScript errors or non-read browser requests. Private was empty before restart,
previous map restored and INI unchanged. Three public instances retained their process state.

## Command hover text — 2026-11-11

Command list options and autocomplete suggestions now use the exact canonical command as their
native title tooltip. Removed the generic list-level tooltip and moved selection/insert/send
guidance into command-help, also linked with aria-describedby. The short labels remain unchanged.
Fourteen existing command-picker checks passed in Firefox/Chromium and screenshots regenerated.
Native tooltip painting is browser-controlled; headless checks cover the picker behavior.
Local build only; no server deployment performed for this request.

## Command hover private deployment — 2026-11-11 local / 2026-11-12 UTC

Explicitly authorized deployment installed SHA-256
`1be3c8246500541a7f793c894d46bce27ce4ddad96f240bfee839e0bc573b9a5`.
Live Firefox/Chromium confirmed exact served bytes, raw command title attributes on list options
and autocomplete, absent generic list title, helper guidance, categories and layout. Native OS
hover painting is not captured by headless checks. Zero page errors or non-read requests.
Private was empty before restart, map restored and INI unchanged; public instances untouched.

## Readable command semantics update — 2026-11-11 local

Updated readable output and command descriptions together: Score is Cash only for returned
KFPlayerReplicationInfo objects/defaults; their Ping byte becomes approximate milliseconds with
raw value retained and saturation at 255 called out. KFGameType.KFGameLength maps 0/1/2/3 to
Short/Normal/Long/Custom, other integers Unknown. MaxMonsters uses the HUD label only for
KFGameReplicationInfo; KFGameType is labeled game state. Unknown/custom classes keep neutral
labels and original values. Bare scalar replies remain unchanged. Raw mode is unchanged.
Matching command-list descriptions explain custom length, sampled/capped ping, base-class
score reads and the two counter meanings. Categories and command syntax unchanged.

Validation: 74 unit tests passed, two Windows platform skips; 44 Firefox/Chromium browser
checks passed. Tests cover returned-class context, mixed defaults/live objects, saturation,
invalid values, unknown enums, raw restoration and no mutation from formatting. Synthetic
screenshots updated. Build 277,773 bytes. Local only; no deployment authorized/performed.

## Expanded readable explanations - 2026-11-11 local

Shared presentation facts now cover 152 distinct class/property pairs in the offered commands,
including 98 with specific short descriptions. Added voting thresholds/timers, minutes versus
seconds, game-clock timestamps, Zed Time and damage scales, difficulty presets, sampled player
state, match results, pause ownership, network roles and message-buffer diagnostics. The picker
and autocomplete also search the short descriptions. The 27/202/259 categories, command strings
and progression assessments are unchanged.

Formatting now requires a recognized class/property pair before converting booleans, seasonal
names or units. String values such as a server named True or ET_None remain text. Unknown/custom
classes, unknown enum values, malformed values and unattributed scalar replies retain their values.
Class-default/live-object provenance and exact Raw restoration remain. No added commands execute
on selection or formatting, and no new live/progression verification is claimed.

Validation: 81 unit tests passed, two Windows platform skips; 46 Firefox/Chromium browser checks
passed. New cases cover percentage versus multiplier, time units/timestamps, inactive lobby
countdown, absent pawn health, match/network enums, scoped booleans, shared-buffer preservation,
description search and zero requests from formatting/selection. Synthetic screenshots regenerated
and inspected. Build 292,047 bytes; git diff --check passed. Local only; no server changes/deployment.

## Complete command presentation pass - 2026-11-11 local

All 461 unique offered invocations now have specific short help and explicit output decisions,
covering all 375 queried/set property pairs. The 27 administration shortcuts reuse compatible
entries. Removed generic read/default/setter descriptions. All 25 setters describe the target
and relevant application limits while retaining the process-restart progression warning.

The presentation report records 241 GETALL invocations with known-value translations, 132 with
labeled raw values, and 88 scalar/text/action/structured/artifact/log-only cases. Returned-class
context still governs conversion, including KF subclasses returned by base-class queries.
Each raw-output choice has an explanation; no units, success results, client state or progression
clearance are invented. Technical notes expose the output-handling reason without a catalog UI.

Source checks corrected WaveTimeElapsed to the pacing clock carried across later waves, Time to
the WarningTimer level-clock deadline, and MaxMonsters on KFGameType to the simultaneous-spawn
cap. Inherited, obsolete, sampled and policy-only meanings are identified explicitly. No category,
canonical command string, progression assessment or game-server setting was changed.

Build validation now checks all offered entries through tools/command-presentation.cjs and
rejects missing explanations/output decisions. docs/COMMAND-PRESENTATION.md is generated and
unit-checked for drift. The full research inventory remains outside the browser payload.

Validation: 86 unit tests passed, two Windows platform skips; 50 Firefox/Chromium browser checks
passed. Both engines previewed every offered entry with no commands sent. Checks cover scoped
formatting, raw restoration, inherited meanings, specific setter warnings, output notes, search,
category preservation and responsive bounds. Targeted help tests passed again after the final
wording adjustment. Synthetic screenshots regenerated and the new output-notes example inspected.
Build: 338,734 bytes. Local only; no deployment or real-server mutation.

## Complete command presentation - authorized private deployment

User explicitly requested deployment. Installed the 338,734-byte template, SHA-256
12c63cb267e01fbb7fb1eff157b11186e2410134e1a8939892a72e5b3e7de780.
Backup: /root/modernadmin-private-backups/20261112T034331147872Z.
Private was empty before restart, returned to KF-Deck16 and retained byte-identical INI contents.
The three public container identities, PIDs and start times were unchanged. Startup policy unchanged.

Read-only Firefox and Chromium checks verified exact served bytes and previewed all 461 unique
commands, with specific descriptions, output notes, setter explanations, category counts and
warning/preference persistence. Synthetic values injected only into each isolated browser checked
readable formatting and exact Raw restoration; no game console commands were executed. Zero page
errors or non-read requests. Verification tunnel 18078 closed; user tunnel 18077 untouched.
Evidence remains in the private migration workspace: modernadmin-command-presentation-deployment.json
and modernadmin-command-presentation-live-check.json. This is UI acceptance, not new command,
whitelist or progression certification.

## Generic PlayInfo descriptions (2026-11-13)

The form adapter now preserves descriptions supplied on stock PlayInfo label
spans as visible help and input hover text. It normalizes nonbreaking spaces
for wrapping and gives explicit descriptions priority over the adjacent
security-level column. No plugin names, setting names or custom endpoints are
added to the frontend.

An unrelated synthetic community-plugin form exercises text and checkbox
descriptions, literal hostile text, unchanged field names and POST payloads,
unchecked-checkbox omission, save/readback and mobile wrapping in Firefox and
Chromium. The full suite passed (244 browser tests; 2 skipped), followed by 120
passing focused browser regressions after the final checkbox-help adjustment.
The unit suite also passed. These are local browser tests, not a production
deployment or a browser connection to the isolated KF1 game lab.