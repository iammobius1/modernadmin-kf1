"""Build a source-inclusive, deterministic development release ZIP.
SPDX-License-Identifier: GPL-3.0-only
"""
import hashlib
import json
from pathlib import Path
import zipfile

from build import build

ROOT = Path(__file__).resolve().parents[1]
FILES = (
    "README.md", "LICENSE", "CHANGELOG.md", "CONTRIBUTING.md", "SECURITY.md",
    "package.json", "package-lock.json", "playwright.config.js", ".gitignore", ".gitattributes",
)
DIRECTORIES = {"src": {".html", ".css", ".js"}, "docs": {".md"}, "tools": {".py"},
               "tests": {".py", ".js"}, "dist": {".htm", ".json"}}


def package():
    build()
    version = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
    manifest_version = json.loads((ROOT / "dist/manifest.json").read_text(encoding="utf-8"))["version"]
    if version != manifest_version or any(c not in "0123456789abcdefghijklmnopqrstuvwxyz.-" for c in version):
        raise ValueError("Version fields must agree and be safe filenames")
    paths = [ROOT / name for name in FILES]
    for directory, suffixes in DIRECTORIES.items():
        paths.extend(path for path in (ROOT / directory).rglob("*") if path.is_file() and path.suffix in suffixes and "__pycache__" not in path.parts)
    folder = f"modernadmin-kf1-{version}"
    artifact = ROOT / "artifacts" / f"{folder}.zip"
    artifact.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(artifact, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(paths):
            entry = zipfile.ZipInfo(f"{folder}/{path.relative_to(ROOT).as_posix()}", date_time=(2026, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            entry.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(entry, path.read_bytes())
    checksum = hashlib.sha256(artifact.read_bytes()).hexdigest()
    artifact.with_suffix(".zip.sha256").write_text(f"{checksum}  {artifact.name}\n", encoding="ascii")
    print(f"Packaged {len(paths)} original project files: {artifact.name}\nSHA256 {checksum}")


if __name__ == "__main__":
    package()
