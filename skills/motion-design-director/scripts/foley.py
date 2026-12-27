"""Deterministic, non-musical proof-of-sync for the geometric contact sample."""
import array
import math
import random
import sys
import wave
from fractions import Fraction

sys.dont_write_bytecode = True
from director import cue_samples, nearest, rate, require

SR = 48000


def write_mix(plan, outfile):
    fps = rate(plan)
    count = nearest(Fraction(plan["durationFrames"], 1) / fps, SR)
    require(count <= SR*600, "Split long proof mixes into reels")
    samples = array.array("h", [0])*count
    for cue in plan["cues"]:
        require(cue["source"] == "synth:contact", "Unsupported cue")
        start, cut = cue_samples(cue["eventFrame"], fps, cue["transientOffset"], cue["trim"], SR)
        attack = start + nearest(cue["transientOffset"], SR) - cut
        rng = random.Random(19)
        gain = 10**(cue["gain"]/20)
        tail = nearest(cue["tail"], SR)
        require(attack + tail <= count, "Tail exceeds project. Adjust the envelope.")
        for i in range(tail):
            t = i/SR
            tap = .42 * rng.uniform(-1, 1)*math.exp(-340*t)
            body = .65 * math.cos(2*math.pi*147*t)*math.exp(-43*t)
            edge = .26 * math.sin(2*math.pi*967*t)*math.exp(-115*t)
            value = samples[attack+i] + round((tap+body+edge)*32767*gain*min(1,(tail-i)/48))
            require(abs(value) <= 32767, "Reduce overlapping FX gain")
            samples[attack+i] = value
    if sys.byteorder != "little":
        samples.byteswap()
    with wave.open(str(outfile), "wb") as out:
        out.setparams((1, 2, SR, 0, "NONE", ""))
        out.writeframes(samples.tobytes())
