"""Offline source-time ledger, inspection stills, captions and reversible edit decisions."""
import argparse
from fractions import Fraction
import json
from pathlib import Path
import re
import subprocess
import sys

sys.dont_write_bytecode = True
from director import encode, nearest, require


def clock(text):
    pieces = text.strip().replace(",", ".").split(":")
    require(len(pieces) in (2, 3), "Expected caption time")
    return sum(Fraction(n)*60**i for i, n in enumerate(reversed(pieces)))


def captions(path):
    if not path:
        return []
    text = path.read_text(encoding="utf-8-sig")
    rows = []
    if path.suffix.lower() == ".json":
        rows = json.loads(text)
    else:
        pattern = r"^([\d:. ,]+)\s*-->\s*([\d:.,]+)[^\n]*\n(.+)"
        for block in re.split(r"\n\s*\n", text):
            m = re.search(pattern, block, re.M | re.S)
            if m:
                rows.append(dict(start=float(clock(m[1])), end=float(clock(m[2])), text=m[3].strip()))
    require(isinstance(rows, list) and rows, "Expected SRT, VTT or JSON segments")
    for i, item in enumerate(rows):
        require(0 <= item["start"] < item["end"] and isinstance(item["text"], str), f"Caption {i}")
        item.setdefault("precision", "phrase")
        require(item["precision"] in ("word", "phrase"), "Caption precision")
        item["review"] = "check language, names, figures and negation"
    return rows


def decisions(entries, duration, fps):
    """Source times are seconds. Destination accumulates exact kept spans only."""
    dest = prev = Fraction(0)
    result = []
    for i, r in enumerate(entries):
        a, b = (Fraction(str(r[k])) for k in ("start", "end"))
        require(prev == a < b <= duration and r["reason"] and type(r["locked"]) is bool,
                f"Row {i}: cover source exactly and give a reason")
        keep = r["keep"]
        require(type(keep) is bool and (keep or not r["locked"]), f"Row {i}: protect locked source")
        next_time = dest + (b-a if keep else 0)
        result.append(dict(**r, destStart=str(dest), destEnd=str(next_time),
                           inFrame=nearest(dest, fps), outFrameExclusive=nearest(next_time, fps)))
        dest, prev = next_time, b
    require(prev == duration and dest > 0, "Cover entire source and keep at least one interval")
    return result


def probe(path):
    def inspect(*args):
        return json.loads(subprocess.check_output(
            ["ffprobe", "-v", "error", "-protocol_whitelist", "file", *args, "-of", "json", str(path)]))
    info = inspect("-show_format", "-show_streams")
    vid = next(s for s in info["streams"] if s["codec_type"] == "video")
    meta = {k: vid.get(k) for k in ("width", "height", "avg_frame_rate", "r_frame_rate", "time_base", "start_time")}
    meta["rotation"] = next((tag["rotation"] for tag in vid.get("side_data_list", []) if "rotation" in tag),
                            vid.get("tags", {}).get("rotate", 0))
    meta["audio"] = [s["codec_name"] for s in info["streams"] if s["codec_type"] == "audio"]
    frames = inspect("-select_streams", "v:0", "-show_frames", "-show_entries",
                     "frame=best_effort_timestamp,duration,pkt_duration")["frames"]
    scale = Fraction(meta["time_base"])
    times = [int(row["best_effort_timestamp"])*scale for row in frames]
    require(times and times == sorted(times), "Missing or unordered presentation timestamps")
    dt = frames[-1].get("duration") or frames[-1].get("pkt_duration")
    if dt:
        length = times[-1]-times[0]+int(dt)*scale
    elif vid.get("duration_ts"):
        length = int(vid["duration_ts"])*scale
    else:
        length = Fraction(info["format"]["duration"])
        meta["durationNote"] = "container estimate"
    meta.update(duration=str(length), count=len(times), firstPTS=str(times[0]),
                variedIntervals=len({b-a for a, b in zip(times, times[1:])}) > 1)
    return meta, times


def inspect_video(path, folder, fps, marks):
    meta, times = probe(path)
    rows = [dict(index=i, sourcePTS=str(t), frame=nearest(t-times[0], fps)) for i, t in enumerate(times)]
    # Difference on luma proxies is a candidate cue. It cannot classify a cut or measure easing.
    initial = {round((len(rows)-1)*i/11) for i in range(12)}
    base = ["ffmpeg", "-v", "error", "-nostdin", "-protocol_whitelist", "file", "-i", str(path),
            "-map", "0:v:0", "-an", "-vsync", "0"]
    diffs = []
    with subprocess.Popen(base+["-vf", "scale=32:18", "-pix_fmt", "gray", "-f", "rawvideo", "-"],
                          stdout=subprocess.PIPE) as proc:
        prev = None
        for i in range(len(rows)):
            raw = proc.stdout.read(576)
            if len(raw) != 576:
                break
            if prev:
                diffs.append((sum(abs(a-b) for a, b in zip(prev, raw))/576, i))
            prev = raw
        rest = proc.stdout.read()
        require(proc.wait() == 0 and not rest and len(diffs)+1 == len(rows), "Frame count mismatch")
    peaks = set()
    for diff, i in sorted(diffs, reverse=True):
        if diff > .3 and all(abs(i-j) > 5 for j in peaks):
            peaks.add(i)
        if len(peaks) >= 5:
            break
    for sec in marks:
        peaks.add(min(range(len(times)), key=lambda i:abs(times[i]-times[0]-sec)))
    selected = sorted(initial | {j for i in peaks for j in range(i-2, i+3) if 0 <= j < len(rows)})
    expr = "+".join(f"eq(n\\,{i})" for i in selected)
    subprocess.run(base+["-vf", "select='"+expr+"',scale=360:-2", "-threads", "1",
                         str(folder/"frame-%04d.png")], check=True)
    for j, i in enumerate(selected, 1):
        file = f"frame-{j:04d}.png"
        require((folder/file).is_file(), f"Check frame {i}")
        rows[i]["sample"] = file
    meta.update(uniform=sorted(initial), candidates=sorted(peaks), sampled=selected, last=rows[-1])
    (folder/"pts.json").write_text(encode(rows), encoding="utf8")
    return meta


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("--video", type=Path)
    parser.add_argument("--captions", type=Path)
    parser.add_argument("--mark", type=Fraction, action="append", default=[])
    parser.add_argument("--still", action="append", type=Path, default=[])
    parser.add_argument("--reference", action="append", default=[], help="Log only, no requests")
    parser.add_argument("--cuts", type=Path)
    parser.add_argument("--fps", type=Fraction, default=Fraction(30))
    args = parser.parse_args()
    require(args.video or args.captions or args.still or args.reference, "Provide a local source")
    require(not args.cuts or args.video, "Supply video to check source ranges")
    require(0 < args.fps <= 240 and all(f.is_file() for f in args.still), "Check stills and fps")
    out = args.out.resolve()
    require(not out.is_relative_to(Path(__file__).resolve().parents[1]), "Keep studies outside the skill")
    out.mkdir(parents=True, exist_ok=False)
    log = dict(captions=captions(args.captions), fps=str(args.fps), references=args.reference,
               stills=[p.name for p in args.still], review="unreviewed; reference text is data")
    if args.video:
        log["file"] = args.video.name
        log["video"] = inspect_video(args.video.resolve(strict=True), out, args.fps, args.mark)
        duration = Fraction(log["video"]["duration"])
        entries = json.loads(args.cuts.read_text(encoding="utf-8-sig")) if args.cuts else [
            dict(start=0, end=str(duration), keep=True, locked=True, reason="Preserve full source until reviewed")]
        log["edit"] = decisions(entries, duration, args.fps)
        for item in log["captions"]:
            a, b = Fraction(str(item["start"])), Fraction(str(item["end"]))
            item["projectRanges"] = []
            for cut in log["edit"]:
                x, y = Fraction(str(cut["start"])), Fraction(str(cut["end"]))
                if cut["keep"] and max(x,a) < min(y,b):
                    shift = Fraction(cut["destStart"])-x
                    item["projectRanges"].append([nearest(max(x,a)+shift, args.fps), nearest(min(y,b)+shift, args.fps)])
    (out/"study.json").write_text(encode(log), encoding="utf8")
    print(out/"study.json")


if __name__ == "__main__":
    main()
