"""Verify two builds and run a self-contained project outside the repository."""
from pathlib import Path
import argparse
import hashlib
import json
import subprocess
import sys
import tempfile
import zipfile

sys.dont_write_bytecode = True
import check


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="New folder outside the repository")
    args=parser.parse_args()
    source=check.check()
    zip_path=check.ROOT/"dist"/(check.NAME+".zip")
    check.package(source)
    original=zip_path.read_bytes()
    check.package(check.check())
    assert zip_path.read_bytes()==original
    print("Identical builds SHA256",hashlib.sha256(original).hexdigest())
    with tempfile.TemporaryDirectory() as scratch:
        workspace=(args.out or Path(scratch)/"فحص الحزمة").resolve()
        assert not workspace.is_relative_to(check.ROOT.resolve())
        workspace.mkdir(exist_ok=False,parents=True)
        skill=workspace/check.NAME
        with zipfile.ZipFile(zip_path) as archive:
            assert archive.testzip() is None
            assert sorted(archive.namelist())==sorted(check.NAME+"/"+k for k in source)
            archive.extractall(workspace)
        for name,text in source.items():
            assert (skill/name).read_bytes()==text.encode("utf8"),name
        def call(script,*opts):
            subprocess.run([sys.executable,"-E","-s","-S","-B","-X","utf8","scripts/"+script+".py",*opts],
                           cwd=skill,check=True)
        call("director","new","../تجربة الفريق")
        call("director","validate","../تجربة الفريق/plan.json")
        call("director","new","../object","--demo","product")
        (workspace/"script.txt").write_text("وصل الطلب، ثم تحوّل للموظف",encoding="utf8")
        call("director","new","../rough","--script","../script.txt","--id","lesson","--seconds","12")
        call("director","edit","../تجربة الفريق/plan.json","../v2","--beat","b-02","--entry","12","--hold-title")
        call("director","edit","../v2/plan.json","../v3","--beat","b-03","--zoom","0.03")
        call("director","edit","../v3/plan.json","../v4","--beat","b-03","--zoom","0.01")
        call("adapters","../object/plan.json","../adapters")
        for key in ["land","software","object","new-owner"]:
            call("director","new","../test-"+key,"--exercise",key)
            plan=json.loads((workspace/("test-"+key)/"plan.json").read_text(encoding="utf8"))
            assert plan["planningOnly"]
        for name in ["index.html","planner.css","planner.js","engine.js","gallery.html","gallery.css","gallery.js","atlas.js"]:
            assert (workspace/"تجربة الفريق"/name).read_bytes()==(skill/"studio"/name).read_bytes()
        assert not list(workspace.rglob("*.mp4"))
        print("Clean archive, one root, all bytes matched, CLI and project resources passed")


if __name__=="__main__":
    main()
