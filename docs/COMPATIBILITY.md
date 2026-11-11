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
| Windows local tests | 40 unit checks passed, 2 Unix checks skipped; 192 browser cases exercised successfully across the full run and targeted fix verification; 2 deliberate screenshot skips |
| Linux local checks | All 42 unit checks passed under Ubuntu WSL, including Unix ownership/mode, symlinks, artwork preparation, theme contrast and diagnostic parsing |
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
2. Exercise Summer/Halloween settings and actual client visuals; Christmas/regular readback
   across normal map travel has been verified.
3. Test concurrent administrators and shared-console ambiguity.
4. With a real Steam client, earn an eligible perk statistic, reconnect/relaunch, and confirm
   progress persists. Check browser eligibility separately from the A2S VAC flag.
5. Validate install/upgrade/restore on conventional Linux and Windows game installations.
6. Check localization and modified stock WebAdmin skins before claiming their support.

Use an empty private instance and explicit owner authorization for live mutations. Back up the
UI and relevant game settings separately, restore both after the trial, and record exact builds
and outcomes. Never publish real configs, credentials or raw player/console captures.
