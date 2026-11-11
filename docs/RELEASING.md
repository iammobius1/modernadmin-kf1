# GitHub and releases

Local development does not automatically create a GitHub repository, push commits or publish
a release. GitHub hosts source and downloads; GitHub Pages is not the live administration UI.

## First publication

Review the repository for private data, then create an empty public `modernadmin-kf1` repository
in the intended account. Connect and push the reviewed local history:

```sh
git remote add origin https://github.com/YOUR_ACCOUNT/modernadmin-kf1.git
git push -u origin main
```

Enable private vulnerability reporting and check the Windows/Linux CI results before publishing
release artifacts. The community repository must exclude the separate migration workspace,
stock game files, real settings and credentials.

## Prepare a release

1. Update `package.json`, regenerate its lockfile with `npm install --package-lock-only`, and
   update the UI label and changelog. The build reads its version from package.json.
2. Record applicable compatibility/acceptance results. Fixture success is not live certification.
3. Run the clean-checkout workflow:

   ```sh
   npm ci
   npx playwright install chromium firefox
   npm test
   npm run screenshots
   npm run package
   ```

4. Review `artifacts/modernadmin-kf1-VERSION/`. It contains the built template, matching source,
   license, documentation, test/install tools and SHA256SUMS. The packager uses a file allowlist
   and refuses an existing output directory. Move a previous artifact aside before rebuilding
   the same version; do not merge old and new release contents.
5. Archive that complete directory with a normal ZIP utility or use the CI artifact download.
   No archive-library dependency is needed. Verify SHA256SUMS after extraction.
6. Commit/tag the reviewed version and publish a preview release with precise tested-platform
   notes. Include corresponding source alongside the generated template.

The workflow assembles a source-inclusive artifact; it does not deploy or publish releases.
