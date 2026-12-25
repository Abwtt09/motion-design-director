#!/usr/bin/env python3
"""Build a time-labelled contact sheet for a local video (ffmpeg + Pillow)."""
import argparse
import io
import json
import math
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


def probe(path):
    args = ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
            "stream=width,height,duration,avg_frame_rate:format=duration", "-of", "json", str(path)]
    data = json.loads(subprocess.check_output(args))
    stream = data["streams"][0]
    raw = stream.get("duration", data.get("format", {}).get("duration"))
    if not raw or raw == "N/A":
        raw = data["format"]["duration"]
    duration = float(raw)
    if not math.isfinite(duration) or duration <= 0:
        raise ValueError("Video duration is unknown or invalid")
    return duration, stream["width"], stream["height"], stream.get("avg_frame_rate", "unknown")


def get_frame(path, t, width=288):
    args = ["ffmpeg", "-v", "error", "-ss", f"{t:.4f}", "-i", str(path), "-frames:v", "1",
            "-vf", f"scale={width}:-2:flags=lanczos", "-f", "image2pipe", "-vcodec", "png", "-threads", "1", "-"]
    raw = subprocess.check_output(args)
    if not raw:
        raise ValueError(f"No decodable frame at {t:.3f}s")
    return Image.open(io.BytesIO(raw)).convert("RGB")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--samples", type=int, default=16)
    parser.add_argument("--times", help="Comma-separated seconds from beginning of video")
    parser.add_argument("--columns", type=int, default=4)
    args = parser.parse_args()
    if not args.video.is_file():
        parser.error("Input video not found")
    if args.output.suffix.lower() not in (".jpg", ".jpeg", ".png"):
        parser.error("Output must be JPG or PNG")
    if not 1 <= args.samples <= 96 or not 1 <= args.columns <= 10:
        parser.error("Choose 1–96 samples and 1–10 columns")
    duration, width, height, fps = probe(args.video)
    # Avoid seeking at the exact end, where a decoder may return no frame.
    try:
        num, den = map(float, fps.split("/"))
        tail = max(0.04, 2 * den / num) if num > 0 else 0.1
    except (ValueError, ZeroDivisionError):
        tail = 0.1
    last = max(0, duration - min(tail, duration / 2))
    if args.times:
        timestamps = [float(s.strip()) for s in args.times.split(",")]
        if len(timestamps) > 96 or any(not math.isfinite(t) or t < 0 or t > duration for t in timestamps):
            parser.error("Specify up to 96 timestamps within the video's duration")
        timestamps = sorted(set(min(t, last) for t in timestamps))
    else:
        timestamps = [i * last / max(1, args.samples - 1) for i in range(args.samples)]
    frames = [(t, get_frame(args.video, t)) for t in timestamps]
    # Uniform tiles; portrait and landscape are handled without cropping.
    tile_w = 288
    tile_h = min(560, max(160, round(tile_w * height / width)))
    gap, cap, header = 12, 26, 50
    columns = min(args.columns, len(frames))
    rows = math.ceil(len(frames) / columns)
    sheet = Image.new("RGB", (gap + columns * (tile_w + gap), header + rows * (tile_h + cap + gap)), "#151a1d")
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()
    draw.text((gap, 10), f"{width}x{height} | {duration:.3f}s | fps={fps} | {len(frames)} samples", fill="white", font=font)
    draw.text((gap, 27), "Visual frame samples only; check motion and audio in playback.", fill="#adb9bf", font=font)
    for i, (t, image) in enumerate(frames):
        x = gap + (i % columns) * (tile_w + gap)
        y = header + (i // columns) * (tile_h + cap + gap)
        tile = ImageOps.contain(image, (tile_w, tile_h), Image.Resampling.LANCZOS)
        sheet.paste(tile, (x + (tile_w - tile.width) // 2, y + (tile_h - tile.height) // 2))
        draw.text((x + 2, y + tile_h + 5), f"{t:07.3f}s", fill="#f3f6f7", font=font)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(args.output, quality=92)
    print(f"Saved {len(frames)} frames to {args.output} (duration {duration:.3f}s)")


if __name__ == "__main__":
    main()
