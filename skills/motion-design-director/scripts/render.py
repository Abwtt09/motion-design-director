"""Optional browser or Node Canvas adapter. Input is validated data, never a web page."""
import argparse
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True
from director import ROOT, load, require, encode
from foley import write_mix


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("--frame", type=int, help="One exact frame, PNG")
    parser.add_argument("--canvas-backend", choices=("browser", "node"), default="browser",
                        help="Use local Playwright/Chromium (default) or @napi-rs/canvas (node)")
    args = parser.parse_args()
    p = load(args.plan)
    require(not p.get("planningOnly"), "Planning exercise. Create a production plan first.")
    require(not any(a["status"] == "linked" for a in p["assets"]), "Use your project's asset adapter")
    frame = args.frame
    target = args.out.resolve()
    require(not target.is_relative_to(ROOT), "Choose output outside skill")
    require(not target.exists(), "Choose a new output filename")
    require(target.suffix.lower() == (".mp4" if frame is None else ".png"), "Expected .mp4 or --frame .png")
    require(frame is None or 0 <= frame < p["durationFrames"], "Outside plan")
    require(shutil.which("node"), "Node.js required")
    if frame is None:
        require(shutil.which("ffmpeg"), "FFmpeg with libx264 required")
        require(not (p["width"] % 2 or p["height"] % 2), "Use even dimensions for YUV 420")
    target.parent.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        temp = Path(temp)
        data, mix, output = temp/"data.json", temp/"mix.wav", temp/target.name
        data.write_text(encode(p), encoding="utf8")
        if p["cues"] and frame is None:
            write_mix(p, mix)
        cmd = ["node", str(ROOT/"scripts"/"frames.cjs"), str(data), str(output),
               str(frame if frame is not None else -1), args.canvas_backend]
        subprocess.run(cmd, check=True)
        require(output.stat().st_size, "No output")
        output.rename(target)
    print(target)


if __name__ == "__main__":
    try:
        main()
    except (KeyError, ValueError, OSError, TypeError, subprocess.CalledProcessError) as e:
        sys.exit(f"Render blocked. {e}")
