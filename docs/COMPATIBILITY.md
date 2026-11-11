# Compatibility and acceptance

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
