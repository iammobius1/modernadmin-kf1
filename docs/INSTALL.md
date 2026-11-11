# Install, upgrade and remove ModernAdmin

These instructions cover the development milestone. A clean game installation with stock
WebAdmin templates is the baseline. Other skins and modified handlers may be incompatible.

## Requirements

- A working KF1 server with stock `xWebAdmin.UTServerAdmin` WebAdmin enabled.
- Working access to that instance's existing WebAdmin address and administrator login.
- A modern browser with JavaScript, `fetch`, `DOMParser` and native dialogs.
- Python 3.10+ on the machine where you build/install. The running game does not need Python.
- Write access as the owner of the target Web directory, and a separate writable backup location.
- For full functionality: current-game/map, scoreboard, console and game-setting privileges.

Keep the existing WebAdmin network exposure and authentication. ModernAdmin does not add TLS
or replace KF's old HTTP authentication. Use a private network, VPN or SSH tunnel as appropriate
for your installation. Do not put credentials into the HTML, URLs, repository or a build command.

## Understand the paths

`--web-root` is the **Web directory**, not `System` and not `Web/ServerAdmin`.
Only `ServerAdmin/rootframe.htm` is installed in this milestone. The other stock templates must
remain present because the UI reads their handler responses and links to their pages.

`--backup` is a **new directory for this installation**, outside all Web directories. It stores
the original template, its checksum, permissions, installation path and installed checksum.
Keep it until you are sure you will never need that rollback. Never serve backups over HTTP.

The installer rejects symlink/junction paths. Supply actual paths instead. Use the same account
that owns the game files so newly created directories retain the expected ownership. Linux file
mode and UID/GID are preserved for the replaced file. Extended ACLs, SELinux labels and xattrs
are not captured by this initial installer; installations requiring those need a filesystem
backup and a reviewed manual deployment procedure.

## Conventional installation

1. Download/extract a project release or clone the source repository. For a source checkout,
   run `python3 tools/build.py` from its root. Release archives already include `dist`.
2. Pick the affected game instance and a maintenance window. Stop that game process using your
   normal controls. The installer never stops a server and does not detect whether it is running.
   `--server-stopped` is your acknowledgement, not a runtime check.
3. Inspect the dry run:

   ```sh
   python3 tools/install.py plan \
     --web-root /srv/kf1/Web \
     --backup /srv/kf1-webadmin-backups/modernadmin-001
   ```

4. Install with the same arguments:

   ```sh
   python3 tools/install.py install \
     --web-root /srv/kf1/Web \
     --backup /srv/kf1-webadmin-backups/modernadmin-001 \
     --server-stopped
   ```

5. Start the game using your normal controls. Load the same `/ServerAdmin/` address as before.
   Hard-refresh the browser. Restarting the game during installation also avoids uncertainty
   about UWeb's cached templates; routine use of the zed selector does not require a restart.
6. Follow the [acceptance checks](COMPATIBILITY.md). Keep the original administration links
   accessible until you have verified the controls you use.

On Windows, use `python` and quote paths with spaces. For example:

```powershell
python tools/install.py plan --web-root 'D:\KFServer\Web' --backup 'D:\KFBackups\modernadmin-001'
python tools/install.py install --web-root 'D:\KFServer\Web' --backup 'D:\KFBackups\modernadmin-001' --server-stopped
```

Filesystem tooling is tested on Windows and Linux in CI. The actual KF WebAdmin runtime still
requires platform-specific live verification; do not infer Windows game support from installer tests.

## Shared base with a persistent per-instance overlay

For a layout in which `/srv/kf1/base` is the shared lower directory and
`/srv/kf1/instances/public/upper` is that instance's writable layer:

1. Stop the affected container/game and ensure its overlay is unmounted. Do not modify an
   overlay's lower, upper or work directory behind a mounted filesystem. Other instances can
   continue using the unchanged shared lower directory.
2. Run as the owner of the overlay directories. Use the **upper's Web directory as the target**
   and the lower's Web directory only as a read-only reference:

   ```sh
   python3 tools/install.py plan \
     --web-root /srv/kf1/instances/public/upper/Web \
     --base-web-root /srv/kf1/base/Web \
     --backup /srv/kf1-webadmin-backups/public-modernadmin-001

   python3 tools/install.py install \
     --web-root /srv/kf1/instances/public/upper/Web \
     --base-web-root /srv/kf1/base/Web \
     --backup /srv/kf1-webadmin-backups/public-modernadmin-001 \
     --server-stopped
   ```

3. Start that instance and perform acceptance checks. Repeat deliberately for each additional
   instance; this installer does not discover or deploy to every container automatically.

The base remains unchanged. If the upper did not originally have this template, restore removes
only the added upper file, exposing the original lower file. Empty parent directories may remain.
If the lower changed after installation, automatic restore refuses rather than expose an
unexpected file. The initial installer assumes a normal overlay without whiteouts/opaque
directories at these Web paths; inspect unusual overlay layouts manually.

For a disposable container filesystem, copying into the running container will be lost when it
is recreated. Use a persistent bind mount/overlay or a reproducible image integration instead.
Do not modify the common lower tree to customize a single instance.

## Upgrade

Build/extract the new version, stop the affected instance, and install with a **new backup path**.
The backup contains the currently installed UI, allowing rollback to the preceding version.
Keep older backups to return all the way to stock. Restore in reverse installation order.
Do not run SteamCMD validation/update at the same time as installation; an update may replace
stock Web files, and compatibility needs checking again afterward.

## Restore / uninstall

Stop the affected instance and unmount its overlay if applicable. Preview the rollback first:

```sh
python3 tools/install.py restore \
  --web-root /srv/kf1/Web \
  --backup /srv/kf1-webadmin-backups/modernadmin-001
```

Then apply it:

```sh
python3 tools/install.py restore \
  --web-root /srv/kf1/Web \
  --backup /srv/kf1-webadmin-backups/modernadmin-001 \
  --apply --server-stopped
```

For an overlay, pass its `upper/Web` as `--web-root`. The backup records its lower reference;
`--base-web-root` is not needed for restore. The target must match the backup's recorded path.

Restore refuses corrupt backups or templates modified since installation. Preserve any manual
edits and inspect the differences before resolving such a refusal. Restart the game and refresh
the browser after restoring. No game settings are reverted: a theme you selected through the UI
remains a game configuration change, separate from the UI installation.

## Troubleshooting

- **Stock UI still appears:** verify the active instance's actual Web path and skin, the overlay
  target, browser cache, and whether the game was restarted after installation.
- **Unsupported handler / access denied:** try an account with the required stock permissions.
  A changed skin or localized/custom template may need adapter support. No action is taken when
  required map controls are missing.
- **Theme readback fails:** use the original console to inspect the result. Do not repeatedly
  click Save. The interface does not retry mutations or infer success from HTTP 200 alone.
- **Map-change timeout:** a request can execute even if its response is lost. Wait and refresh
  before issuing another change. The UI reports requested versus confirmed map transitions.
- **Game is stopped:** its WebAdmin is stopped too. Start it through your existing server controls.
