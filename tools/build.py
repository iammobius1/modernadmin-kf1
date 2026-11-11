"""Build a single original template for KF1's existing rootframe route.
SPDX-License-Identifier: GPL-3.0-only
"""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def build():
    template = (ROOT / "src/rootframe.html").read_text(encoding="utf-8")
    for marker, source in (("/* MODERNADMIN_STYLE */", "styles.css"), ("/* MODERNADMIN_SCRIPT */", "app.js")):
        assert template.count(marker) == 1
        content = (ROOT / "src" / source).read_text(encoding="utf-8")
        assert "</script" not in content.lower() and "</style" not in content.lower()
        template = template.replace(marker, content)
    # UWeb's existing headers may advertise a legacy charset. ASCII source is
    # interpreted identically by UTF-8 and Windows-1252; UI symbols use entities.
    data = template.encode("ascii")
    assert b"<%" not in data, "Do not interpolate raw server strings into script/HTML"
    destination = ROOT / "dist/ServerAdmin"
    destination.mkdir(parents=True, exist_ok=True)
    (destination / "rootframe.htm").write_bytes(data)
    manifest = {"project": "modernadmin-kf1", "version": "0.1.0-dev", "files": {
        "ServerAdmin/rootframe.htm": hashlib.sha256(data).hexdigest()
    }}
    (ROOT / "dist/manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Built ServerAdmin/rootframe.htm ({len(data)} bytes)")


if __name__ == "__main__":
    build()
