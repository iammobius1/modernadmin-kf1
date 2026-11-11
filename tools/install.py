"""Plan/install/restore UI files only. No service, SSH or game-config operations.
SPDX-License-Identifier: GPL-3.0-only
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import stat
import tempfile

ROOT = Path(__file__).resolve().parents[1]
RELATIVE = Path("ServerAdmin/rootframe.htm")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def safe_path(value):
    """Reject symbolic links/junctions, including in existing parent directories."""
    path = Path(os.path.abspath(value))
    for item in (path, *path.parents):
        if item.is_symlink() or (hasattr(item, "is_junction") and item.is_junction()):
            raise ValueError(f"Symlinks/junctions are not supported: {item}")
    return path


def within(path, parent):
    return path == parent or parent in path.parents


def metadata(path):
    info = path.stat()
    return {"mode": stat.S_IMODE(info.st_mode), "uid": info.st_uid, "gid": info.st_gid}


def atomic_write(path, data, permissions):
    safe_path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, temporary = tempfile.mkstemp(prefix=".modernadmin-", dir=path.parent)
    try:
        with os.fdopen(fd, "wb") as stream:
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())
        if hasattr(os, "chown"):
            info = os.stat(temporary)
            if (info.st_uid, info.st_gid) != (permissions["uid"], permissions["gid"]):
                os.chown(temporary, permissions["uid"], permissions["gid"])
        os.chmod(temporary, permissions["mode"])
        os.replace(temporary, path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def prepare(web_root, base_web_root, backup, distribution):
    web = safe_path(web_root)
    base = safe_path(base_web_root) if base_web_root else web
    archive = safe_path(backup)
    dist = safe_path(distribution)
    if within(archive, web) or within(archive, base) or within(web, archive) or within(base, archive):
        raise ValueError("Backup must be outside and separate from both Web directories")
    if base_web_root and (within(web, base) or within(base, web)):
        raise ValueError("An overlay target and its base Web directory must be separate")
    if archive.exists():
        raise ValueError("Backup already exists; use a new backup directory for each installation")
    source = safe_path(dist / RELATIVE)
    data = source.read_bytes()
    manifest = json.loads((dist / "manifest.json").read_text(encoding="utf-8"))
    if manifest.get("project") != "modernadmin-kf1" or manifest.get("files") != {RELATIVE.as_posix(): digest(data)}:
        raise ValueError("Build manifest does not match the single allowed UI file; rebuild first")
    if b"ModernAdmin KF1" not in data or b"<%" in data:
        raise ValueError("Unexpected UI payload")
    target = safe_path(web / RELATIVE)
    effective = target if target.exists() else safe_path(base / RELATIVE)
    original = effective.read_bytes()
    if b"frameset" not in original.lower() and b"ModernAdmin KF1" not in original:
        raise ValueError("Unrecognized rootframe template; inspect the installation manually")
    for name, markers in {
        "current_game.htm": (b"<%MapSelect%>", b"<%MapButton%>"),
        "current_console.htm": (b"<%LogURI%>",),
        "current_console_log.htm": (b"<%LogText%>",),
    }.items():
        candidate = safe_path(web / "ServerAdmin" / name)
        if not candidate.exists():
            candidate = safe_path(base / "ServerAdmin" / name)
        content = candidate.read_bytes()
        if not all(marker in content for marker in markers):
            raise ValueError(f"Unsupported/missing stock handler template: {name}")
    plan = {
        "schema": 1, "project": "modernadmin-kf1", "target": str(target),
        "base_target": str(safe_path(base / RELATIVE)) if base_web_root else None,
        "backup": str(archive), "existed": target.exists(),
        "original_sha256": digest(original), "installed_sha256": digest(data),
        "permissions": metadata(effective), "version": manifest["version"],
    }
    return plan, data, original


def install(web_root, base_web_root, backup, distribution, apply=False):
    plan, data, original = prepare(web_root, base_web_root, backup, distribution)
    if not apply:
        return {"operation": "plan", **plan}
    archive = Path(plan["backup"])
    archive.mkdir(parents=True, exist_ok=False, mode=0o700)
    # Both the backup and its manifest are durable before replacing the template.
    for name, content in (("original.bin", original), ("manifest.json", (json.dumps(plan, indent=2) + "\n").encode())):
        with (archive / name).open("xb") as stream:
            stream.write(content)
            stream.flush()
            os.fsync(stream.fileno())
        os.chmod(archive / name, 0o600)
    atomic_write(Path(plan["target"]), data, plan["permissions"])
    assert digest(Path(plan["target"]).read_bytes()) == plan["installed_sha256"]
    return {"operation": "installed", **plan}


def restore(web_root, backup, apply=False):
    web = safe_path(web_root)
    archive = safe_path(backup)
    plan = json.loads(safe_path(archive / "manifest.json").read_text(encoding="utf-8"))
    target = safe_path(web / RELATIVE)
    if plan.get("schema") != 1 or plan.get("project") != "modernadmin-kf1" or plan.get("target") != str(target):
        raise ValueError("Backup belongs to a different installation")
    original = safe_path(archive / "original.bin").read_bytes()
    if digest(original) != plan["original_sha256"]:
        raise ValueError("Backup checksum failed; refusing restore")
    if not plan["existed"]:
        base = safe_path(plan["base_target"])
        if digest(base.read_bytes()) != plan["original_sha256"]:
            raise ValueError("Overlay base changed since installation; resolve it manually before restore")
    current = digest(target.read_bytes()) if target.exists() else None
    restored = plan["original_sha256"] if plan["existed"] else None
    if current == restored:
        return {"operation": "already-restored", "target": str(target)}
    if current != plan["installed_sha256"]:
        raise ValueError("Installed template was changed externally; refusing to overwrite it")
    if apply:
        if plan["existed"]:
            atomic_write(target, original, plan["permissions"])
        else:
            # Offline overlay upper directory: remove only our file, exposing the unchanged lower file.
            target.unlink()
    return {"operation": "restored" if apply else "restore-plan", "target": str(target), "existed_before_install": plan["existed"]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("operation", choices=("plan", "install", "restore"))
    parser.add_argument("--web-root", required=True, help="Web directory to write (or offline overlay upper/Web)")
    parser.add_argument("--base-web-root", help="Read-only lower Web directory for an offline overlay")
    parser.add_argument("--backup", required=True, help="New backup directory outside Web; existing backup for restore")
    parser.add_argument("--dist", default=str(ROOT / "dist"))
    parser.add_argument("--apply", action="store_true", help="Required to perform a restore; otherwise it is a dry run")
    parser.add_argument("--server-stopped", action="store_true", help="Acknowledge that affected game/container is stopped")
    args = parser.parse_args()
    writes = args.operation == "install" or (args.operation == "restore" and args.apply)
    if writes and not args.server_stopped:
        parser.error("Stop the affected server/container first, then supply --server-stopped. The tool never stops it for you.")
    try:
        if args.operation == "restore":
            result = restore(args.web_root, args.backup, args.apply)
        else:
            result = install(args.web_root, args.base_web_root, args.backup, args.dist, args.operation == "install")
        print(json.dumps(result, indent=2))
    except (OSError, ValueError, KeyError, TypeError) as error:
        parser.exit(1, f"Refused: {error}\n")


if __name__ == "__main__":
    main()
