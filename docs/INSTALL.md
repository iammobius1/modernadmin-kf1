# Installation, upgrades and removal

The normal deployment is **one standard KF1 installation on one server**. Containers, shared
bases and per-instance overlays are optional; see [OVERLAYS.md](OVERLAYS.md).

## Before installing

- Verify stock KF1 WebAdmin works and you know its administrator login/address.
- Identify `Web/ServerAdmin/rootframe.htm`. Preserve all other Web files.
- Run `npm run build` in a checkout to produce the template and SHA-256 manifest.
- Stop the affected game for installation. Starting it afterward avoids stale UWeb template caches.

The UI does not enable WebAdmin, change access control, open ports or configure TLS. Keep
existing private access through your LAN, VPN or SSH tunnel. There is no new daemon to start.

## Copy installation: no scripting runtime required

Run as the game installation's owner. Use your actual paths. Create a **new backup location
outside Web** for each install/upgrade. Verify the downloaded template's hash against its manifest.

Linux shell, from an extracted release/source checkout, after stopping KF:

```sh
mkdir -m 700 /srv/kf-webadmin-backup-001
cp -p /srv/kf/Web/ServerAdmin/rootframe.htm /srv/kf-webadmin-backup-001/rootframe.htm
sha256sum dist/ServerAdmin/rootframe.htm
cat dist/manifest.json
cp dist/ServerAdmin/rootframe.htm /srv/kf/Web/ServerAdmin/rootframe.htm
```

Windows PowerShell, after stopping KF:

```powershell
New-Item -ItemType Directory -Path 'D:\KFBackups\modernadmin-001' -ErrorAction Stop
Copy-Item -LiteralPath 'D:\KFServer\Web\ServerAdmin\rootframe.htm' -Destination 'D:\KFBackups\modernadmin-001\rootframe.htm'
Get-FileHash -Algorithm SHA256 -LiteralPath '.\dist\ServerAdmin\rootframe.htm'
Get-Content -LiteralPath '.\dist\manifest.json'
Copy-Item -LiteralPath '.\dist\ServerAdmin\rootframe.htm' -Destination 'D:\KFServer\Web\ServerAdmin\rootframe.htm'
```

Start KF with your normal launcher. Visit `/ServerAdmin/` at its existing address and refresh
your browser. The game serves the UI and handles its administration requests. Neither Node.js
nor Python is required on the game server for a copy installation.

## Optional installed game artwork

The UI works without images. Prepare the icon and cover from your installed
`Help/` files, then place them in `Web/images/`. Appearance has separate toggles
for the brand icon, cover/characters and tab icon.

See [artwork paths and setup](ARTWORK.md) for the preparation command, custom
images and removal. These proprietary assets are not included in the repository
or releases.

## Optional checksummed installer

If Node.js 22+ is already available where you manage the files, the helper validates the stock
templates, preserves a backup, installs atomically and refuses unsafe restores. It never controls
game processes. `--web-root` means the **Web directory**, not `System` or `Web/ServerAdmin`.
`--server-stopped` is your acknowledgement, not a process probe.

```sh
node tools/install.cjs plan --web-root /srv/kf/Web --backup /srv/kf-backups/modernadmin-001
node tools/install.cjs install --web-root /srv/kf/Web --backup /srv/kf-backups/modernadmin-001 --server-stopped
```

Use quoted Windows paths with the same commands. The helper rejects symlinks/junctions,
overlapping Web/backup paths, reused backup directories and incompatible templates. Run as
the file owner. Linux UID/GID and mode are preserved; extended ACLs, xattrs and SELinux labels
are not captured. Use your usual filesystem backup tooling if those are required.

## Upgrade and uninstall

For an upgrade: stop KF, back up the current template in a **new** location, install the new
release, then start KF. Keep the original stock backup. Restore upgrades in reverse order.
Do not run SteamCMD update/validation concurrently; it may replace Web files.

For a manual uninstall: stop KF, copy the backed-up `rootframe.htm` over the installed template,
start KF, and refresh the browser. For the helper, preview and then apply:

```sh
node tools/install.cjs restore --web-root /srv/kf/Web --backup /srv/kf-backups/modernadmin-001
node tools/install.cjs restore --web-root /srv/kf/Web --backup /srv/kf-backups/modernadmin-001 --apply --server-stopped
```

Restore refuses corrupt backups, a different installation, or a template edited since installation.
Preserve manual edits and inspect differences before resolving a refusal. UI removal does not
undo game settings selected through it. Clear local history separately with its button or browser
site-storage controls.

## Private access through SSH

For WebAdmin bound to the server's loopback interface:

```sh
ssh -N -L 127.0.0.1:18075:127.0.0.1:8075 USER@YOUR_SERVER
```

Open <http://127.0.0.1:18075/ServerAdmin/> and use your **WebAdmin** credentials, separate from
SSH credentials. Keep the tunnel open; Ctrl+C closes it. Substitute the actual remote WebAdmin
port. The local bind is loopback-only, so it does not expose the service to your LAN/Internet.

## Troubleshooting

- **Stock page remains:** check the active Web path/skin, copied file, browser cache and game restart.
- **Accounts/groups unavailable:** these require stock advanced administration. A basic server
  may expose only Current and Defaults. ModernAdmin does not edit the access-control configuration.
- **Action denied:** server privileges remain authoritative. Review the returned response;
  HTTP 200 alone is not proof that a setting changed.
- **Refresh pauses:** the tab may be hidden, a field focused, a dialog open, or a form dirty.
  Background refresh never reloads the document or overwrites unsaved form edits.
- **Map-change response lost:** wait and refresh. Mutations are never retried automatically.
- **History missing:** it is optional and browser-local, per origin/port and WebAdmin path.
  Another tunnel port/browser has separate storage; denied/full storage falls back to tab memory.
