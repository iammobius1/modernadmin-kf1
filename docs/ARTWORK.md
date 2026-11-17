# Artwork and image locations

ModernAdmin uses optional images from the owner's existing KF1 installation.
**Game artwork is not stored in this Git repository or distributed in releases.**

## Files

Paths below are relative to the game installation:

| Purpose | Original game file | Prepared file | URL served by KF |
| --- | --- | --- | --- |
| Icon beside ModernAdmin; tab icon | `Help/KFIcon.ico` | `Web/images/modernadmin-kf-icon.bmp` | `/images/modernadmin-kf-icon.bmp` |
| Cover panel, including KF logo and characters | `Help/KillingFloorLogo.bmp` | `Web/images/modernadmin-kf-cover.bmp` | `/images/modernadmin-kf-cover.bmp` |
| Optional custom panel image | Your JPEG/GIF/BMP | `Web/images/<filename>` | `/images/<filename>` |

The small brand icon and the cover containing the logo are separate images.
They are loaded by [src/artwork.js](../src/artwork.js), not embedded in the
generated `rootframe.htm`.

## Prepare from your installation

On a machine with Node.js 22+ and the owned game files:

```sh
node tools/prepare-art.cjs --game-root /srv/kf
node tools/prepare-art.cjs --game-root /srv/kf --apply
```

The first command shows a plan. The second creates the two prepared files.
Use a quoted Windows path such as `"D:\KFServer"` on Windows.
`--web-root PATH` selects a different Web directory for staging or overlays.

The [helper](../tools/prepare-art.cjs) copies the cover unchanged and rewraps
the installed icon's pixels in a BMP header. Stock UWeb serves JPEG/GIF/BMP,
not ICO. No image library or Python is required. Identical existing files are
accepted; different files are never overwritten.

If the game server lacks Node, prepare on another machine and copy only the
two resulting BMPs into its `Web/images/`. Keep them out of release archives.

## Select or remove artwork

Use **Appearance** to toggle the icon, cover/characters and favicon separately.
For a custom panel, upload its image to `Web/images/` and enter a same-server
path such as `/images/community.jpg`. External URLs are rejected.

Preferences are stored in the browser. Missing images fall back to the plain
layout. The template restore helper leaves artwork alone; remove prepared files
manually if desired.

## Images that are in Git

[docs/screenshots/](screenshots/) holds PNG renders of the synthetic preview.
They demonstrate the UI without game artwork, real players or server credentials.
Regenerate all examples with `npm run screenshots`; see the
[gallery](SCREENSHOTS.md).
