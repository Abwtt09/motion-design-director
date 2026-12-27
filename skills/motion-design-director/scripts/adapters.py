"""Translate a validated local plan into HyperFrames and Remotion projects."""
import argparse
import json
from pathlib import Path
import shutil
import sys

sys.dont_write_bytecode = True
from director import ROOT, encode, load, rate, require, selected


def export(source, output, engine="both"):
    plan = load(source)
    require(not plan.get("planningOnly"), "Planning exercise. Use a production plan.")
    assets = {a["id"]: a["status"] for a in plan["assets"]}
    for scene in plan["scenes"]:
        for key in scene["assetIds"] + selected(scene)["assetIds"]:
            require(assets[key] == "generated",
                    f"{scene['beatId']} needs {key}. Composite linked footage in the editor first.")
    output = output.resolve()
    require(not output.is_relative_to(ROOT), "Create projects outside the skill")
    # Never copy executable code from an imported project. JSON.parse preserves
    # arbitrary note keys and the external script has no literal HTML tags.
    data = json.dumps(encode(plan), ensure_ascii=True).replace("<", r"\u003c")
    project = "window.INITIAL_PLAN = JSON.parse(" + data + ");\n"
    studio = ROOT / "studio"
    fps = rate(plan)
    duration = f"{float(plan['durationFrames'] / fps):.12f}".rstrip("0").rstrip(".")
    output.mkdir(parents=True, exist_ok=False)
    mix = None
    for name in ("hyperframes", "remotion"):
        if engine not in (name, "both"):
            continue
        target = output / name
        target.mkdir()
        (target / "project.js").write_text(project, encoding="utf-8")
        shutil.copyfile(studio / "engine.js", target / "engine.js")
        if plan["cues"]:
            from foley import write_mix
            audio = target / ("mix.wav" if name == "hyperframes" else "public/mix.wav")
            audio.parent.mkdir(exist_ok=True)
            if mix:
                shutil.copyfile(mix, audio)
            else:
                write_mix(plan, audio)
                mix = audio
        if name == "remotion":
            shutil.copyfile(studio / "remotion.jsx", target / "index.jsx")
        else:
            html = (studio / "hyperframes.html").read_text(encoding="utf-8")
            replacements = {
                "WIDTH": plan["width"], "HEIGHT": plan["height"],
                "DURATION": duration, "FPS": fps, "LANG": plan["language"],
                "DIR": "rtl" if plan["language"] == "ar" else "ltr",
                "MIX": (f'<audio id="foley" src="mix.wav" preload="auto" data-start="0" '
                        f'data-duration="{duration}" data-track-index="1"></audio>') if mix else "",
            }
            for key, value in replacements.items():
                html = html.replace("{{" + key + "}}", str(value))
            (target / "index.html").write_text(html, encoding="utf-8")
        print(name, target, plan["durationFrames"], "frames @", fps)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("plan", type=Path)
    cli.add_argument("output", type=Path, help="new directory outside the skill")
    cli.add_argument("--engine", choices=("both", "hyperframes", "remotion"), default="both")
    args = cli.parse_args()
    export(args.plan, args.output, args.engine)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, ArithmeticError, AttributeError) as exc:
        sys.exit(f"Adapter export failed. Check the plan and use a new destination. {exc}")
