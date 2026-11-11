# GitHub and releases

The repository name is `modernadmin-kf1`. Local development does not automatically create a
GitHub repository, push commits, deploy to a game server or publish a release.

## First publication

1. Review the staged/tracked files. Only original project code, docs, tests and GPL license
   belong in this repository. Do not add the external migration workspace or stock game files.
2. Create an **empty public** `modernadmin-kf1` repository in the intended GitHub account.
   Do not initialize it with another README/license if pushing this existing local repository.
3. Commit the reviewed source if not already committed, then connect and push:

   ```sh
   git remote add origin https://github.com/YOUR_ACCOUNT/modernadmin-kf1.git
   git push -u origin main
   ```

4. Enable private vulnerability reporting. Review the repository description, topics and issue
   settings. State clearly that this is KF1 and an early development project.

With an authenticated GitHub CLI, repository creation can instead be done with:

```sh
gh repo create YOUR_ACCOUNT/modernadmin-kf1 --public --source=. --remote=origin --push
```

Those commands publish code. Run them only after reviewing the intended account, visibility and
contents. GitHub hosts the source and release downloads; GitHub Pages is not the live game UI.

## Prepare a release

1. Finish the applicable compatibility/acceptance checks. Never promote synthetic tests into
   claims of live KF support.
2. Update the version in `package.json`, its lockfile, the build manifest generator and UI label;
   record changes and known limitations in `CHANGELOG.md`.
3. Run CI-equivalent tests on clean checkouts and build the archive:

   ```sh
   python tools/build.py
   python -m unittest discover -s tests -v
   npm ci
   npx playwright install chromium
   npm test
   python tools/package_release.py
   ```

4. Inspect the ZIP and its SHA-256 file in `artifacts/`. It must contain the built UI, matching
   source, GPL license, documentation, installer and local test tooling, with no game assets or
   private files. The package script uses a fixed allowlist, not the whole workspace.
5. Commit and tag the reviewed version. Create a GitHub prerelease for unproven builds; upload
   the source-inclusive ZIP and checksum and list the exact tested game builds/platforms.

Distribution includes corresponding source for the generated inline bundle. Do not publish
only the generated template while omitting the source and build instructions.
