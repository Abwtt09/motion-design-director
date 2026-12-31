#!/usr/bin/env python3
"""Audit a local render with ffprobe and ffmpeg. JSON output, exit 0 pass, 1 mismatch, 2 error.

Read dimensions as coded, fps as an average, and duration as container seconds.
Count decoded video frames. Measure each audio stream without modifying the file.
Metering cannot establish the absence of music, intelligibility or creative quality.
"""
import argparse
import json
import math
import re
import subprocess
from fractions import Fraction
from pathlib import Path


class Parser(argparse.ArgumentParser):
    def error(self, message):
        raise ValueError(message)


def options():
    p = Parser(description=__doc__)
    p.add_argument("video", type=Path)
    p.add_argument("--size", metavar="WIDTHxHEIGHT")
    p.add_argument("--fps", type=Fraction, help="Average rate, e.g. 30 or 30000/1001")
    p.add_argument("--frames", type=int)
    p.add_argument("--duration", type=float, help="Seconds, tolerance half a video frame")
    p.add_argument("--audio-streams", type=int)
    p.add_argument("--audio", choices=["any", "active", "silent", "none"], default="any",
                   help=("active requires signal on at least one stream, silent accepts absent or "
                         "digital silence, none requires no audio streams"))
    p.add_argument("--max-peak", type=float, help="Maximum true peak in dBTP on any stream")
    args = p.parse_args()
    if args.size is not None and not re.fullmatch(r"[1-9]\d*x[1-9]\d*", args.size):
        p.error("Use --size WIDTHxHEIGHT, e.g. 1080x1920")
    for value in (args.frames, args.fps, args.duration):
        if value is not None and (not math.isfinite(value) or value <= 0):
            p.error("Frames, fps and duration must be positive")
    if args.audio_streams is not None and args.audio_streams < 0:
        p.error("Audio stream count cannot be negative")
    if args.max_peak is not None and not math.isfinite(args.max_peak):
        p.error("True peak limit must be finite")
    return args


def run(command):
    result = subprocess.run(command, capture_output=True, encoding="utf-8", errors="replace")
    if result.returncode or (command[0] == "ffprobe" and result.stderr.strip()):
        raise ValueError(f"{command[0]} failed. {result.stderr.strip()[-1000:]}")
    return result


def measure(path, stream):
    # loudnorm writes its input measurements to the log. Discard the output.
    report = run(["ffmpeg", "-hide_banner", "-nostats", "-nostdin", "-xerror",
                  "-i", path, "-map", f"0:{stream['index']}", "-af", "loudnorm=print_format=json",
                  "-f", "null", "-"]).stderr
    match = re.search(r'\{\s*"input_i"[^{}]+\}', report)
    if not match:
        raise ValueError(f"No loudness report for stream {stream['index']}")
    stats = json.loads(match.group())
    peak, loudness = float(stats["input_tp"]), float(stats["input_i"])
    if peak != -math.inf and not math.isfinite(peak):
        raise ValueError(f"Invalid peak on stream {stream['index']}")
    return {
        "index": stream["index"], "codec": stream.get("codec_name"),
        "channels": stream.get("channels"), "sample_rate": stream.get("sample_rate"),
        "integrated_lufs": loudness if math.isfinite(loudness) else None,
        "true_peak_dbtp": peak if math.isfinite(peak) else None,
        "digital_silence": peak == -math.inf,
    }


def audit(args):
    if not args.video.is_file():
        raise ValueError(f"File not found: {args.video}")
    path = str(args.video.resolve())
    probe = run(["ffprobe", "-v", "error", "-count_frames", "-show_entries",
                 "stream=index,codec_type,codec_name,width,height,duration,avg_frame_rate,"
                 "nb_read_frames,channels,sample_rate:stream_disposition=attached_pic:format=duration",
                 "-of", "json", path])
    data = json.loads(probe.stdout)
    streams = data.get("streams", [])
    video = next((s for s in streams if s["codec_type"] == "video"
                  and not s.get("disposition", {}).get("attached_pic")), None)
    if video is None:
        raise ValueError("No video stream found")
    frames = int(video.get("nb_read_frames", 0))
    fps = Fraction(video.get("avg_frame_rate", "0"))
    duration = float(data.get("format", {}).get("duration") or video.get("duration") or 0)
    if frames <= 0 or fps <= 0 or not math.isfinite(duration) or duration <= 0:
        raise ValueError("Missing or invalid video frames, average rate or duration")
    size = f"{video['width']}x{video['height']}"
    audio = [measure(path, s) for s in streams if s["codec_type"] == "audio"]
    active = any(not s["digital_silence"] for s in audio)
    errors = []
    for label, actual, expected in (("size", size, args.size), ("frames", frames, args.frames),
                                    ("audio streams", len(audio), args.audio_streams)):
        if expected is not None and actual != expected:
            errors.append(f"Expected {label} {expected}, got {actual}")
    if args.fps is not None and abs(fps - args.fps) > Fraction(1, 1000):
        errors.append(f"Expected {args.fps} fps, got {fps}")
    if args.duration is not None and abs(duration - args.duration) > 0.5 / float(fps):
        errors.append(f"Expected {args.duration}s, got {duration}s")
    if args.audio == "active" and not active:
        errors.append("Expected an audio signal, found only silence or no audio")
    if args.audio == "silent" and active:
        errors.append("Expected silence, detected an audio signal")
    if args.audio == "none" and audio:
        errors.append("Expected no audio streams")
    for s in audio:
        peak = s["true_peak_dbtp"]
        if args.max_peak is not None and peak is not None and peak > args.max_peak:
            errors.append(f"Stream {s['index']} peaks at {peak} dBTP, above {args.max_peak}")
    return {
        "status": "mismatch" if errors else "pass",
        "errors": errors,
        "file": args.video.name,
        "video": {
            "index": video["index"], "codec": video.get("codec_name"),
            "size": size, "avg_fps": str(fps), "frames": frames,
        },
        "duration_seconds": duration,
        "audio_streams": len(audio),
        "audio": audio,
        "scope": ("Technical measurements only. Listen to verify content. "
                  "Null LUFS may indicate a short or quiet stream."),
    }


if __name__ == "__main__":
    try:
        result = audit(options())
        print(json.dumps(result, indent=2, allow_nan=False))
        raise SystemExit(1 if result["errors"] else 0)
    except (OSError, ValueError, KeyError, ArithmeticError) as exc:
        print(json.dumps({"status": "error", "errors": [str(exc)]}))
        raise SystemExit(2)
