# Build and tooling decisions

## One development runtime: Node.js

Node.js 22+ runs the build, synthetic demo server, release assembly, optional installer and unit
tests. The frontend is JavaScript, and Playwright already needs Node. Consolidating the tools
removes Python rather than requiring two runtimes for small scripts. Build and preview use only
Node's standard library.

The sole direct development dependency is **Playwright**, pinned through the npm lockfile.
It provides real headless Firefox/Chromium execution, form interactions, network failure
simulation, controlled clocks and screenshot rendering. DOM-only mocks would miss differences
such as Chromium losing the association between table-row forms and their fields in legacy HTML.

There is no frontend framework, transpiler, CSS framework, runtime package or CDN. Those are
unnecessary for this UI and would increase build/deployment complexity.

## Build

`node tools/build.cjs` (or `npm run build`) reads the original HTML/CSS/JavaScript, normalizes
line endings, embeds assets in `rootframe.htm`, checks that the shell is ASCII and contains no
raw game-string substitutions, and writes its SHA-256 manifest. It does not connect to a server,
run SteamCMD, compile game code or change configuration.

One bundled template uses an existing UWeb route; it does not assume KF can serve arbitrary JS
files. The browser runs the UI while the existing game handlers execute administration actions.

The large command metadata index is gzip-compressed with Node's built-in `zlib`, embedded in that
same template, and decoded asynchronously with the browser's built-in `DecompressionStream` API.
This keeps the legacy server's template smaller without a network dependency or compression library.
Current Firefox and Chromium are covered by tests. A browser without this API shows a catalog-loading
error while the core UI and curated commands remain available. No Python or research tools are needed
to build from the checked-in factual command index; raw game source and binaries are not distributed.

## Install and distribute

The default installation is a backup and one-file copy. It needs no development runtime on the
game server. The optional Node installer adds checksummed backup, validation and rollback.

`npm run package` assembles a release directory containing the built template, corresponding
source, GPL license, docs and checksums. It refuses an existing directory to prevent stale files
leaking into a release. GitHub's artifact service or a normal ZIP utility can archive the folder;
this project does not need a custom ZIP implementation or another packaging dependency.

## Windows and Linux

- Build/install tooling uses Node APIs rather than shell-specific `cp`, `sed` or PowerShell commands.
- npm commands are the same in Windows and Linux shells.
- CI runs installer/unit tests and headless Firefox/Chromium on both platforms.
- Linux ownership/mode and symlink tests run on Linux; Windows reports those as skipped.
- Branded Chrome/Edge can be checked separately. Engine coverage is not a claim that every
  branded browser version was tested. Current Firefox and Chrome are the primary browser targets.

## Why async refresh rather than a Web Worker

`fetch` performs network I/O asynchronously, so waiting for KF does not block the page. A
completion-based timer schedules the next refresh and the shared action lock prevents overlap.
A Worker cannot update the DOM and would add messaging without helping these small responses.
The implementation updates values in the background without document reloads or a second
network client racing the legacy server's shared console state.
