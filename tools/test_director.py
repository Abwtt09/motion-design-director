"""Offline plan and release tests. Run with python tools/test_director.py."""
import contextlib
from fractions import Fraction
import io
import itertools
from pathlib import Path
import re
import shutil
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
import check
sys.path.insert(0, str(check.SKILL / "scripts"))
import director as d
import study


class Timeline(unittest.TestCase):
    def test_absolute_boundaries(self):
        for fps in [24, 25, 30, 60, Fraction(30000,1001)]:
            self.assertEqual(d.nearest(Fraction(1, 2)/fps, fps), 1)
            frames = [d.nearest(Fraction(i,10), fps) for i in range(1001)]
            self.assertEqual(sum(y-x for x,y in zip(frames,frames[1:])), d.nearest(100, fps))
        self.assertEqual(d.nearest('2.40',30),72)
        self.assertEqual((72-12, 108-1),(60,107))
        self.assertEqual(d.assemble([120,90,120],[12,18]),300)
        self.assertEqual(d.cue_samples(126,30,.08,0),(197760,0))
        self.assertEqual(d.cue_samples(1,30,.08,0),(0,2240))

    def test_independent_and_sequential(self):
        keys = ["land","software","object","new-owner"]
        baseline = {key:d.validate(d.exercise(key)) for key in keys}
        a,b,c,other = baseline.values()
        self.assertEqual([row["durationFrames"] for row in baseline.values()],[450,270,360,360])
        self.assertEqual([f["value"] for f in a["facts"]],["600 m²","90,000",str(90000//600)])
        self.assertIn("approximate pin",a["constraint"])
        self.assertEqual([s["range"]["inFrame"] for s in b["scenes"]]+[b["durationFrames"]],[0,60,180,270])
        self.assertTrue(all(s["anchor"]=="ticket" for s in b["scenes"]))
        self.assertEqual(b["facts"][0]["value"],"AX-204")
        self.assertIsNone(c["contactFrame"])
        self.assertEqual(len(c["brand"]["colors"]),3)
        self.assertIn("no VO",c["constraint"])
        self.assertEqual(c["constraint"],other["constraint"])
        self.assertEqual(other["brand"]["cta"],"")
        self.assertFalse(any(x["brand"]["contact"] for x in baseline.values()))
        for plan in [a,b,other]:
            for token in [c["brand"]["owner"],c["brand"]["cta"],*c["brand"]["colors"]]:
                self.assertNotIn(token,d.encode(plan))
        for order in itertools.permutations(keys):
            for key in order:
                fresh = d.exercise(key)
                self.assertEqual(fresh,baseline[key])
                fresh["brand"]["colors"].append("poison")

    def test_meaning(self):
        p = d.validate(d.outline("وصل الطلب، ثم تحوّل للموظف"))
        q = d.validate(d.outline("قارن الطلبين"))
        self.assertEqual([s["anchor"] for s in p["scenes"]],["ticket"]*2)
        self.assertEqual(d.selected(q["scenes"][0])["layout"],"pair")
        self.assertEqual(len(q["facts"]),0)
        self.assertTrue(all(s["timing"]["source"]=="estimated" for s in p["scenes"]))

    def test_conflicts_and_diff(self):
        p=d.demo()
        q=d.validate(d.revise(p,"b-02",choice="assign-desk",hold=True,entry=12))
        self.assertEqual(q["scenes"][::2],p["scenes"][::2])
        self.assertEqual(q["scenes"][1]["motion"]["startFrame"],90)
        self.assertEqual(q["revision"],2)
        q["scenes"][1]["locked"]["visual"]=True
        q["scenes"][2]["locked"]["timing"]=True
        with self.assertRaisesRegex(ValueError,"b-03"):
            d.revise(q,"b-01",length=56)
        with self.assertRaisesRegex(ValueError,"b-02"):
            d.revise(q,"b-02",choice="assign-route")
        q["scenes"][2]["locked"]["timing"]=False
        q=d.validate(d.revise(q,"b-01",length=56,copy="وصل"))
        self.assertEqual(q["scenes"][1]["selectedOptionId"],"assign-desk")
        self.assertEqual(q["scenes"][1]["timing"]["stressFrame"],98)
        q["scenes"][1]["timing"]["source"]="recorded"
        with self.assertRaises(ValueError):
            d.revise(q,"b-01",length=39)
        prod=d.validate(d.revise(d.demo("product"),"b-01",length=300))
        self.assertEqual(prod["cues"][0]["eventFrame"],158)

    def test_reject_invalid(self):
        for mutate in [
            lambda p:p.update(schemaVersion=2),
            lambda p:p["brand"].update(projectId="other"),
            lambda p:p["design"].update(font="Wingdings"),
            lambda p:p["scenes"][0]["locked"].update(copy=1),
            lambda p:p["scenes"][1]["range"].update(outFrameExclusive=-4),
            lambda p:p["scenes"][1]["options"][0].update(id="assign-desk"),
            lambda p:p["scenes"][1].update(beatId="b-01"),
            lambda p:p["scenes"][1].update(selectedOptionId="no-such-choice"),
            lambda p:p["assets"][0].update(status="missing"),
            lambda p:p["facts"][0].update(status="unresolved"),
            lambda p:p["assets"][0].update(status="linked",path="../elsewhere"),
            lambda p:p["assets"][0].update(status="linked",path="imaginary.png"),
        ]:
            p=d.demo()
            mutate(p)
            with self.assertRaises(ValueError):
                d.validate(p,Path.cwd())

    def test_ledger(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder=Path(tmp)
            p=d.demo()
            p["scenes"][0]["notes"]="</script><img onerror=alert(1)>"
            with contextlib.redirect_stdout(io.StringIO()):
                d.save(folder/"جلسة تجريبية",p)
            dest=folder/"جلسة تجريبية"
            self.assertNotIn("<img",(dest/"project.js").read_text(encoding="utf8"))
            self.assertEqual(d.load(dest/"plan.json"),p)
            self.assertFalse(any(dest.glob("*.mp4")))
            with self.assertRaises(FileExistsError):
                d.save(dest,d.demo())
            corrupt=folder/"bad.json"
            corrupt.write_text("{",encoding="utf8")
            with self.assertRaises(ValueError):
                d.load(corrupt)
            for ext,raw in [("srt","1\n00:00:02,400 --> 00:00:03,000\nمثال"),
                            ("vtt","WEBVTT\n\n00:02.400 --> 00:03.000 align:start\nمثال"),
                            ("json",'[{"start":2.4,"end":3,"text":"مثال"}]')]:
                sub=folder/("voice."+ext)
                sub.write_text(raw,encoding="utf8")
                row=study.captions(sub)[0]
                self.assertEqual((row["start"], row["text"], row["precision"]),(2.4,"مثال","phrase"))
        rows=[dict(start=i,end=i+1,keep=i!=1,locked=i==0,reason="editor decision") for i in range(3)]
        self.assertEqual(study.decisions(rows,Fraction(3),30)[-1]["inFrame"],30)
        rows[0]["keep"]=False
        with self.assertRaises(ValueError):
            study.decisions(rows,Fraction(3),30)


class Release(unittest.TestCase):
    def test_isolated_mutations(self):
        with tempfile.TemporaryDirectory() as td, contextlib.redirect_stdout(io.StringIO()):
            root=Path(td)
            skill=root/"skills"/check.NAME
            shutil.copytree(check.SKILL,skill)
            shutil.copytree(check.ROOT/"examples",root/"examples")
            shutil.copyfile(check.ROOT/"README.md",root/"README.md")
            (root/"dist").mkdir()
            shutil.copyfile(check.ROOT/"dist"/(check.NAME+".zip"),root/"dist"/(check.NAME+".zip"))
            with patch.object(check,"ROOT",root),patch.object(check,"SKILL",skill):
                original=check.check()
                first_color=re.search("#[a-fA-F0-9]{6}",original[check.SAMPLE])[0]
                studies=original["references/craft-studies.md"]
                for key,value in {
                    "node_modules/payload.md":"# stray",
                    "studio/x.js":"alert(1)",
                    "studio/client.json":"{}",
                    ".env":"key",
                    "references/orphan.md":"# isolated",
                    "references/direction.md":first_color,
                    "templates/production.md":"[escape](../../../README.md)",
                    "templates/review.md":"tel +1 212 555 0000",
                    "templates/brand.md":"[gone](missing.md)",
                    "SKILL.md":original["SKILL.md"].replace("RTL","LTR"),
                    "studio/index.html":original["studio/index.html"].replace("engine.js","wrong.js"),
                    "studio/gallery.js":"fetch('outside')",
                    "references/sound.md":original["references/sound.md"].replace("CC BY",""),
                    "references/real-estate-components.md":"# empty",
                    "references/craft-studies.md":studies+studies,
                }.items():
                    path=skill/key
                    path.parent.mkdir(exist_ok=True,parents=True)
                    path.write_text(value,encoding="utf8")
                    with self.assertRaises(SystemExit,msg=key):
                        check.check()
                    if key in original:
                        path.write_text(original[key],encoding="utf8")
                    else:
                        path.unlink()
                for value in [studies.replace("DhbFubuB-aX","placeholder"),
                              studies.replace("7g9Qm1e00zU","12345678901"),
                              studies+"\n[x](https://www.instagram.com/reel/fake/)"]:
                    with self.assertRaises(SystemExit):
                        check.studies(value)
                self.assertEqual(check.check(),original)


if __name__=="__main__":
    unittest.main(verbosity=2)
