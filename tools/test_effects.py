"""Regression checks for music-free plans, effects, adapters and optional render QA."""
import array
from copy import deepcopy
from fractions import Fraction
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
import wave

sys.dont_write_bytecode = True
SCRIPTS = Path(__file__).resolve().parents[1] / "skills" / "motion-design-director" / "scripts"
sys.path.insert(0, str(SCRIPTS))
import director as d
from foley import SR, write_mix


class Effects(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)

    def test_motion_events_and_tails(self):
        plan = d.demo()
        originals = set()
        for source, (event, tail, _) in d.EFFECTS.items():
            p = d.validate(d.revise(plan,"b-02",sfx=source.split(":")[1],gain=-18.5))
            c, = p["cues"]
            start = 84 if event == "start" else 102
            self.assertEqual((c["eventFrame"],c["source"],c["gain"]), (start,source,-18.5))
            p = d.validate(d.revise(p,"b-01",length=66))
            self.assertEqual(p["cues"][0]["eventFrame"],start+6)
            p = d.validate(d.revise(p,"b-02",entry=12))
            self.assertEqual(p["cues"][0]["eventFrame"],96 if event=="start" else 108)
            p["fps"] = dict(num=30000,den=1001)
            wav = self.root / "proof.wav"
            write_mix(p,wav)
            with wave.open(str(wav),"rb") as f:
                samples = array.array("h",f.readframes(f.getnframes()))
            if sys.byteorder!="little":
                samples.byteswap()
            attack = d.nearest(Fraction(p["cues"][0]["eventFrame"])/d.rate(p),SR)
            self.assertFalse(any(samples[:attack]))
            self.assertTrue(any(samples[attack:attack+120]))
            self.assertFalse(any(samples[attack+d.nearest(tail,SR):]))
            originals.add(samples[attack:attack+120].tobytes())
            quiet = d.validate(d.revise(p,"b-02",sfx="none"))
            self.assertFalse(quiet["cues"] or quiet["scenes"][1]["cueIds"])
        self.assertEqual(len(originals),4)
        self.assertEqual(plan,d.demo())

    def test_locked_and_layered(self):
        for lock in ("timing","recorded","layered"):
            p=d.demo("product")
            s=p["scenes"][0]
            if lock=="timing":
                s["locked"]["timing"]=True
            elif lock=="recorded":
                s["timing"]["source"]="recorded"
            else:
                p["cues"].append(dict(p["cues"][0],cueId="second"))
                s["cueIds"].append("second")
            d.validate(p)
            for change in (dict(sfx="none"),dict(gain=-9),dict(sfx="paper")):
                with self.assertRaises(ValueError):
                    d.revise(p,"b-01",**change)

    def test_unsupported_audio(self):
        p=d.demo("product")
        for change in (dict(source="music.wav"),dict(bus="music"),dict(gain=1),
                       dict(gain=True),dict(tail=9),dict(tail=0),dict(eventId="start"),
                       dict(eventFrame=120),dict(source="synth:unknown"),dict(bgm={"muted":True})):
            q=deepcopy(p)
            q["cues"][0].update(change)
            with self.assertRaises(ValueError,msg=str(change)):
                d.validate(q)
        for obj in (p,p["assets"][0],p["scenes"][0]):
            obj["musicTracks"]=[{"muted":True}]
            with self.assertRaises(ValueError):
                d.validate(p)
            del obj["musicTracks"]
        p["assets"][0]["kind"]="music"
        with self.assertRaises(ValueError):
            d.validate(p)

    def test_cli_and_engine_handoffs(self):
        for sound in ("air","none"):
            p=d.revise(d.demo("product"),"b-01",sfx=sound)
            source=self.root/"plan.json"
            source.write_text(d.encode(p),encoding="utf8")
            dest=self.root/sound
            subprocess.run([sys.executable,str(SCRIPTS/"adapters.py"),str(source),str(dest)],
                           check=True,capture_output=True)
            html=(dest/"hyperframes/index.html").read_text(encoding="utf8")
            a,b=dest/"hyperframes/mix.wav",dest/"remotion/public/mix.wav"
            self.assertEqual("<audio " in html,sound!="none")
            self.assertEqual([a.exists(),b.exists()],[sound!="none"]*2)
            if sound!="none":
                self.assertEqual(a.read_bytes(),b.read_bytes())

    @unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"), "Requires FFmpeg")
    def test_audit_pass_mismatch_and_error(self):
        video=self.root/"example.mp4"
        wav=self.root/"cue.wav"
        write_mix(d.demo("product"),wav)
        subprocess.run(["ffmpeg","-v","error","-f","lavfi","-i","color=s=96x160:r=30:d=8",
                        "-i",str(wav),"-c:v","mpeg4","-c:a","aac",str(video)],check=True)
        def audit(expected,*args):
            r=subprocess.run([sys.executable,str(SCRIPTS/"render_audit.py"),str(video),*args],
                             capture_output=True,text=True)
            self.assertEqual(r.returncode,expected,r.stdout+r.stderr)
            return json.loads(r.stdout)
        ok=audit(0,"--size","96x160","--fps","30","--duration","8","--frames","240","--audio","active")
        self.assertLess(ok["audio"][0]["true_peak_dbtp"],0)
        self.assertEqual(len(audit(1,"--frames","241","--audio","silent")["errors"]),2)
        video.unlink()
        self.assertEqual(audit(2)["status"],"error")


if __name__=="__main__":
    unittest.main(verbosity=2)
