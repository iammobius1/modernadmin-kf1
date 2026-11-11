"""Filesystem contract tests on temporary, synthetic installations only.
SPDX-License-Identifier: GPL-3.0-only
"""
import importlib.util
from pathlib import Path
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("installer", ROOT / "tools/install.py")
installer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(installer)


class InstallationTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.web = self.root / "game/Web"
        self.templates = self.web / "ServerAdmin"
        self.templates.mkdir(parents=True)
        self.original = b"<html><frameset>synthetic original</frameset></html>\n"
        (self.templates / "rootframe.htm").write_bytes(self.original)
        (self.templates / "current_game.htm").write_bytes(b"<%MapSelect%><%MapButton%>")
        (self.templates / "current_console.htm").write_bytes(b"<%LogURI%>")
        (self.templates / "current_console_log.htm").write_bytes(b"<%LogText%>")
        self.backup = self.root / "backup"
        self.dist = ROOT / "dist"

    def install(self, apply=True):
        return installer.install(self.web, None, self.backup, self.dist, apply)

    def test_plan_does_not_write(self):
        before = list(self.root.rglob("*"))
        self.install(False)
        self.assertEqual(before, list(self.root.rglob("*")))
        self.assertEqual((self.templates / "rootframe.htm").read_bytes(), self.original)

    def test_install_and_restore_exact_bytes_preserve_other_files(self):
        sentinel = self.root / "game/System/KillingFloor.ini"
        sentinel.parent.mkdir()
        sentinel.write_bytes(b"never modify game config")
        plan = self.install()
        self.assertEqual(installer.digest((self.templates / "rootframe.htm").read_bytes()), plan["installed_sha256"])
        installer.restore(self.web, self.backup, True)
        self.assertEqual((self.templates / "rootframe.htm").read_bytes(), self.original)
        self.assertEqual(sentinel.read_bytes(), b"never modify game config")
        self.assertEqual(installer.restore(self.web, self.backup, True)["operation"], "already-restored")

    def test_restore_plan_does_not_write(self):
        self.install()
        before = (self.templates / "rootframe.htm").read_bytes()
        installer.restore(self.web, self.backup, False)
        self.assertEqual((self.templates / "rootframe.htm").read_bytes(), before)

    def test_backup_reuse_refused(self):
        self.install()
        with self.assertRaises(ValueError):
            self.install()

    def test_changed_template_not_overwritten_on_restore(self):
        self.install()
        (self.templates / "rootframe.htm").write_bytes(b"administrator edited this")
        with self.assertRaises(ValueError):
            installer.restore(self.web, self.backup, True)

    def test_corrupt_backup_refused(self):
        self.install()
        (self.backup / "original.bin").write_bytes(b"corrupt")
        with self.assertRaises(ValueError):
            installer.restore(self.web, self.backup, True)

    def test_backup_inside_web_refused(self):
        with self.assertRaises(ValueError):
            installer.install(self.web, None, self.web / "backup", self.dist, True)

    def test_restore_wrong_installation_refused(self):
        self.install()
        with self.assertRaises(ValueError):
            installer.restore(self.root / "other/Web", self.backup, True)

    def test_offline_overlay_install_and_restore_preserve_lower(self):
        upper = self.root / "upper/Web"
        installer.install(upper, self.web, self.backup, self.dist, True)
        self.assertEqual((self.templates / "rootframe.htm").read_bytes(), self.original)
        self.assertTrue((upper / "ServerAdmin/rootframe.htm").exists())
        installer.restore(upper, self.backup, True)
        self.assertFalse((upper / "ServerAdmin/rootframe.htm").exists())
        self.assertEqual((self.templates / "rootframe.htm").read_bytes(), self.original)

    def test_changed_overlay_lower_refused_on_restore(self):
        upper = self.root / "upper/Web"
        installer.install(upper, self.web, self.backup, self.dist, True)
        (self.templates / "rootframe.htm").write_bytes(b"updated stock template")
        with self.assertRaises(ValueError):
            installer.restore(upper, self.backup, True)

    def test_nested_overlay_base_refused(self):
        with self.assertRaises(ValueError):
            installer.install(self.web / "upper", self.web, self.backup, self.dist, True)

    def test_upgrade_then_restore_in_reverse_order(self):
        self.install()
        first = (self.templates / "rootframe.htm").read_bytes()
        next_backup = self.root / "backup2"
        installer.install(self.web, None, next_backup, self.dist, True)
        installer.restore(self.web, next_backup, True)
        self.assertEqual((self.templates / "rootframe.htm").read_bytes(), first)
        installer.restore(self.web, self.backup, True)
        self.assertEqual((self.templates / "rootframe.htm").read_bytes(), self.original)


if __name__ == "__main__":
    unittest.main()
