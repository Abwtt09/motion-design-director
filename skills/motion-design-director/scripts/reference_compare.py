#!/usr/bin/env python3
"""Compare timing in two authorized local video excerpts. Requires FFmpeg, ffprobe and Pillow."""
import argparse
import json
import math
import os
from pathlib import Path
import subprocess

from PIL import Image, ImageChops, ImageDraw, ImageStat


QUIET = 0.001
SIDE = 192


def sample(path, start, duration, count):
    if not path.is_file() or not math.isfinite(start) or start < 0:
        raise ValueError("Provide a local video and a nonnegative start in seconds")
    source = ["-protocol_whitelist", "file", "-i", str(path.resolve())]
    fields = "stream=duration,width,height,sample_aspect_ratio,avg_frame_rate:stream_side_data=rotation:format=duration"
    info = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "V:0", "-show_entries", fields, "-of", "json", *source]))
    if not info.get("streams"):
        raise ValueError("No video track")
    stream = info["streams"][0]
    length = float(stream.get("duration") or info.get("format", {}).get("duration") or 0)
    if duration is None:
        duration = length - start
    if not (math.isfinite(length) and 0.05 <= duration <= 60 and start + duration <= length + 1e-6):
        raise ValueError("Choose 0.05 to 60 seconds entirely within each clip")

    aspect = stream["width"] / stream["height"]
    sar = stream.get("sample_aspect_ratio", "N/A")
    if sar != "N/A":
        a, b = map(int, sar.split(":"))
        if a and b:
            aspect *= a / b
    if any(abs(side.get("rotation", 0)) in (90, 270) for side in stream.get("side_data_list", [])):
        aspect = 1 / aspect
    w, h = (max(1, round(SIDE * min(1, x))) for x in (aspect, 1 / aspect))

    # Keep a short preroll for samples falling between two source frames.
    seek = max(0, start - 1)
    filters = (f"setpts=PTS-{start - seek:.9f}/TB,fps={count / duration:.9f}:start_time=0:round=up,"
               f"scale={w}:{h}:flags=area")
    raw = subprocess.check_output([
        "ffmpeg", "-nostdin", "-v", "error", "-ss", f"{seek:.9f}", *source, "-map", "0:V:0",
        "-an", "-sn", "-dn", "-vf", filters, "-frames:v", str(count), "-threads", "1",
        "-pix_fmt", "rgb24", "-f", "rawvideo", "pipe:1"])
    size = w * h * 3
    if len(raw) != count * size:
        raise ValueError("Incomplete video interval. Shorten the range or check the source timestamps.")
    frames = [Image.frombytes("RGB", (w, h), raw[i:i + size]) for i in range(0, len(raw), size)]
    changes = [0.0]
    for prev, frame in zip(frames, frames[1:]):
        means = ImageStat.Stat(ImageChops.difference(prev, frame)).mean
        changes.append(round(sum(means) / (3 * 255), 6))
    return frames, summarize(changes, start, duration, stream.get("avg_frame_rate"))


def summarize(changes, start, duration, fps):
    n = len(changes)
    times = [round(start + duration * i / n, 6) for i in range(n)]
    candidates = [i for i in range(1, n) if changes[i] > max(QUIET, changes[i - 1])
                  and (i == n - 1 or changes[i] >= changes[i + 1])]
    peaks = []
    for i in sorted(candidates, key=changes.__getitem__, reverse=True):
        if all(abs(i - p["sample"]) >= n * 0.05 for p in peaks):
            peaks.append(dict(sample=i, time_s=times[i], progress=round(i / n, 6), change=changes[i]))
        if len(peaks) == 3:
            break
    holds = []
    first = 0
    for i in range(1, n + 1):
        if i == n or changes[i] > QUIET:
            if i - 1 - first >= 2 and times[i - 1] - times[first] >= 0.1 - 1e-6:
                holds.append(dict(start_s=times[first], end_s=times[i - 1]))
            first = i
    return dict(start_s=start, duration_s=duration, average_fps=fps, sample_times_s=times,
                change=changes, change_peaks=peaks, quiet_holds=holds)


def storyboard(pairs, n):
    # Pair the same fractions of each excerpt, including the largest changes in either.
    selected = {0, n - 1}
    for _, data in pairs:
        selected.update(p["sample"] for p in data["change_peaks"][:2])
    while len(selected) < 10:
        selected.add(max(range(n), key=lambda i: min(abs(i - s) for s in selected)))
    sheet = Image.new("RGB", (864, 1304), "#11181e")
    draw = ImageDraw.Draw(sheet)
    draw.text((18, 12), "PRIVATE STUDY    /    equal progress, different clocks    /    sample times in seconds",
              fill="white")
    for k, i in enumerate(sorted(selected)):
        x, y = 18 + 428 * (k % 2), 44 + 252 * (k // 2)
        draw.text((x, y), f"{i / n:.1%}   /   sample {i + 1} of {n}", fill="#b4c2cd")
        for col, (frames, data) in enumerate(pairs):
            left = x + col * 200
            frame = frames[i]
            sheet.paste(frame, (left + (SIDE - frame.width) // 2, y + 20 + (SIDE - frame.height) // 2))
            label, color = (("REF", "#76e8d4"), ("WORK", "#ffbf66"))[col]
            draw.text((left, y + 218), f"{label} {data['sample_times_s'][i]:.3f}s   change {data['change'][i]:.2%}",
                      fill=color)
    return sheet


def private_file(path, flags):
    return os.open(path, flags, 0o600)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference", type=Path)
    parser.add_argument("work", type=Path)
    for name in ("ref", "work"):
        parser.add_argument(f"--{name}-start", type=float, default=0.0, help="Start in seconds")
        parser.add_argument(f"--{name}-duration", type=float, help="Seconds, default to end (max 60)")
    parser.add_argument("--samples", type=int, default=96, help="16 to 240 samples per excerpt")
    parser.add_argument("--output", type=Path, help="New JSON file, defaults to stdout")
    parser.add_argument("--sheet", type=Path, help="Optional private PNG containing source frames")
    args = parser.parse_args()
    if not 16 <= args.samples <= 240:
        parser.error("Choose 16 to 240 samples")
    try:
        for dest, ext in ((args.output, ".json"), (args.sheet, ".png")):
            if dest and (not dest.parent.is_dir() or dest.suffix.lower() != ext or dest.exists() or dest.is_symlink()
                         or dest.resolve().is_relative_to(Path(__file__).resolve().parents[1])):
                parser.error(f"Choose a new {ext} file outside the skill")
        pairs = [sample(args.reference, args.ref_start, args.ref_duration, args.samples),
                 sample(args.work, args.work_start, args.work_duration, args.samples)]
        report = dict(reference=pairs[0][1], work=pairs[1][1], samples=args.samples,
                      grid="Sample i at i / samples of each excerpt. Requested times, end excluded.",
                      measure="Mean absolute RGB difference from prior sample, 0 to 1. First value is zero.",
                      quiet_threshold=QUIET, minimum_quiet_s=0.1, minimum_quiet_intervals=2,
                      limits="Change is not a cut, subject speed or quality score. Pauses can reflect repeated "
                             "frames. Check full-speed playback and original frames around each peak.")
        encoded = json.dumps(report, indent=2, allow_nan=False) + "\n"
        if args.sheet:
            sheet = storyboard(pairs, args.samples)
            with open(args.sheet, "xb", opener=private_file) as handle:
                sheet.save(handle, format="PNG")
        if args.output:
            with open(args.output, "x", encoding="utf-8", opener=private_file) as handle:
                handle.write(encoded)
        else:
            print(encoded, end="")
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
