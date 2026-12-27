"""Optional checks of actual generated MP4s. Requires ffmpeg and ffprobe."""
import argparse
import array
import json
from pathlib import Path
import math
import subprocess
import sys


def decode(path, *args):
    return subprocess.check_output(["ffmpeg", "-v", "error", "-nostdin", "-i", str(path), *args, "-"])


def inspect(path, product=False):
    info = json.loads(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_streams", "-count_frames", "-of", "json", str(path)]))
    video, *tracks = info["streams"]
    assert [video[k] for k in ("width", "height", "avg_frame_rate", "codec_name")] == [1080, 1920, "30/1", "h264"]
    n = 240 if product else 270
    assert int(video["nb_read_frames"]) == n and abs(float(video["duration"]) - n/30) < .0001
    assert len(tracks) == int(product)
    proxy = decode(path, "-an", "-vf", "scale=90:160", "-pix_fmt", "gray", "-f", "rawvideo")
    area = 90*160
    frames = [proxy[i:i+area] for i in range(0, len(proxy), area)]
    assert len(frames) == n and all(40 < sum(f)/area < 248 and max(f)-min(f)>100 for f in frames)
    key = 126 if product else 102
    delta = lambda a,b: sum(abs(x-y) for x,y in zip(a,b))/area
    result = dict(file=path.name, frames=n, size=[1080,1920], fps="30/1", tracks=len(tracks),
                  eventFrame=key, deltaAtEvent=delta(frames[key],frames[key-1]),
                  finalHoldDelta=delta(frames[-1],frames[-12]))
    assert result["deltaAtEvent"] > .04 and result["finalHoldDelta"] < .15, result
    if product:
        assert int(tracks[0]["sample_rate"]) == 48000
        pcm = array.array("h",decode(path, "-vn", "-ac","1","-ar","48000","-f","s16le"))
        if sys.byteorder != "little":
            pcm.byteswap()
        peak = max(map(abs,pcm))
        onset = next(i for i,v in enumerate(pcm) if abs(v)>peak*.1)
        assert abs(onset-201600) < 1600 and peak < 32767 and max(map(abs,pcm[216000:]))<50
        result.update(sampleRate=48000, firstAbove10Percent=onset, sampleError=onset-201600,
                      peakDBFS=round(20*math.log10(peak/32768),3), codec=tracks[0]["codec_name"])
    return result


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("ui", type=Path)
    p.add_argument("product", type=Path)
    args = p.parse_args()
    print(json.dumps([inspect(args.ui),inspect(args.product, True)], indent=2))
