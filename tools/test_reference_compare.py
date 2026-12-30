"""Run with python tools/test_reference_compare.py. Fixtures contain no sound."""
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / "skills/motion-design-director/scripts/reference_compare.py"
READY = shutil.which("ffmpeg") and shutil.which("ffprobe") and importlib.util.find_spec("PIL")


@unittest.skipUnless(READY, "Requires FFmpeg, ffprobe and Pillow")
class ReferenceCompare(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.root = Path(tmp.name)
        cls.ref = cls.root / "مرجع.mp4"
        cls.work = cls.root / "draft.mp4"
        for path, size, fps, switch in [(cls.ref, "80x144", 24, 36), (cls.work, "128x72", 30, 75)]:
            source = f"color=black:s={size}:r={fps}:d=4,drawbox=c=white:t=fill:enable='gte(n,{switch})'"
            subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-f", "lavfi", "-i", source,
                            "-an", "-c:v", "mpeg4", str(path)], check=True)

    def cli(self, *args, success=True):
        run = subprocess.run([sys.executable, SCRIPT, self.ref, self.work, *args], capture_output=True)
        self.assertEqual(run.returncode, 0 if success else 2, run.stderr)
        return run.stdout

    def test_independent_times_and_equal_progress(self):
        from PIL import Image
        report = self.root / "report.json"
        sheet = self.root / "pair.png"
        raw = self.cli("--ref-start", "0.5", "--ref-duration", "2", "--work-start", "2",
                       "--work-duration", "1", "--samples", "96", "--sheet", sheet, "--output", report)
        self.assertEqual(raw, b"")
        result = json.loads(report.read_text(encoding="utf8"))
        self.assertNotIn(str(self.root), str(result))
        self.assertNotIn("draft.mp4", str(result))
        for key, t in (("reference", 1.5), ("work", 2.5)):
            data = result[key]
            self.assertEqual(len(data["change"]), 96)
            self.assertEqual(data["change_peaks"][0]["progress"], 0.5)
            self.assertEqual(data["change_peaks"][0]["time_s"], t)
            self.assertEqual(data["quiet_holds"][1]["start_s"], t)
            self.assertLess(data["sample_times_s"][-1], data["start_s"] + data["duration_s"])
        with Image.open(sheet) as image:
            self.assertEqual(image.format, "PNG")
            image.verify()

    def test_default_stdout_no_frames(self):
        before = set(self.root.iterdir())
        result = json.loads(self.cli("--ref-start", "3", "--work-start", "3.25"))
        self.assertEqual(set(self.root.iterdir()), before)
        for key in ("reference", "work"):
            self.assertFalse(result[key]["change_peaks"])
            self.assertEqual(len(result[key]["quiet_holds"]), 1)

    def test_invalid_window_and_path_guards(self):
        protected = self.root / "mine.png"
        protected.write_bytes(b"mine")
        unused = self.root / "unused.json"
        for flag, value in [("--sheet", protected), ("--sheet", self.ref), ("--ref-duration", "inf"),
                            ("--work-start", "-1"), ("--samples", "12"), ("--ref-start", "nan"),
                            ("--work-duration", "5"), ("--sheet", SCRIPT.parent / "private.png")]:
            with self.subTest(flag=flag, value=value):
                self.cli(flag, value, "--output", unused, success=False)
                self.assertFalse(unused.exists())
                self.assertEqual(protected.read_bytes(), b"mine")


if __name__ == "__main__":
    unittest.main(verbosity=2)
