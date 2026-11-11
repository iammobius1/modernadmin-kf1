# Compatibility and acceptance

## Current evidence

| Area | Status |
| --- | --- |
| Design reference | KF1 Linux dedicated server v1.0.6.5 / Steam build 1074382; stock English WebAdmin |
| Underlying seasonal operation | Regular -> Christmas -> regular tested across normal map changes, without process restart |
| Existing game process/VAC during that operation | Process unchanged; A2S VAC flag remained true |
| ModernAdmin frontend on a live KF server | **Not yet deployed or tested** |
| Perk progression after ModernAdmin installation | **Not yet verified** |
| Windows KF server, other builds/skins/localizations | Not yet verified |
| Local tests | Synthetic browser fixtures and temporary-filesystem installer tests |

The earlier seasonal test verifies the underlying operation, not this new frontend. VAC being
enabled does not prove perk progression or whitelist eligibility. No Tripwire certification is
claimed. Existing server modifications are outside this UI's compatibility claim.

## Before the first live trial

- Obtain explicit authorization and choose an empty test instance/maintenance window.
- Record the game build, WebAdmin handler/skin, map, theme and running state without publishing
  secrets or private player data.
- Back up the UI and independently preserve any game settings that the trial will change.
- Plan the UI restore and the separate restoration of test settings.
- Install with the game stopped; do not edit a mounted overlay's lower or upper paths.

## Live acceptance checks

1. Existing admin authentication works; unauthenticated access remains denied.
2. The root page serves correctly through the actual UWeb engine and its template cache.
   Validate its bundled size/inline script, not just the local HTTP demo.
3. Map and player data match the original WebAdmin. No console commands execute merely from
   opening or refreshing the landing page.
4. An account without the required permissions cannot execute restricted operations. Unknown
   pages or parsers fail visibly without falsely reporting success.
5. Read the current theme and active collection. Select Christmas and verify the running
   match remains unchanged. Change maps normally and verify the active collection and client
   visuals. Restore the previous setting/map. Separately test Summer and Halloween.
6. Cancel a map-change dialog and verify no travel occurs. Confirm a change on an empty
   instance and verify map load. Check timeout/reconnect behavior without duplicate travel.
7. Verify two concurrent administrator sessions and the limitations of shared console output.
8. With a real Steam client, record an eligible perk statistic, earn progress in a normal
   match, then reconnect/relaunch and confirm it persists. Check the server browser's perk
   eligibility separately from the A2S VAC flag.
9. Test install -> upgrade -> restore on the actual filesystem/overlay arrangement. Confirm
   only intended UI files change and original permissions remain suitable for the game user.
10. Confirm no external assets/telemetry are requested by the UI and no credentials are stored
    in local/session storage or emitted into a release artifact.

Record the build, platform, test date and outcomes before claiming a release supports that
combination. Do not publish raw console logs, real configs or private administrator credentials.
