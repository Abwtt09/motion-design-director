"""Render isolated, deterministic noise effects synchronized to a visual action."""
import array
import math
import sys
import wave
from fractions import Fraction

sys.dont_write_bytecode = True
from director import cue_samples, nearest, rate, require, EFFECTS

SR = 48000


def texture(source, count):
    """Same seeded noise and envelopes as the studio preview at 48 kHz."""
    seed, body = 57, 0.0
    for i in range(count):
        seed = seed * 16807 % (2**31 - 1)
        raw = seed / 2**30 - 1
        body += .14 * (raw - body)
        edge = raw - body
        t = i / SR
        if source == "synth:contact":
            value = .34 * edge * math.exp(-390*t) + 1.15 * body * math.exp(-39*t)
        elif source == "synth:click":
            value = .78 * edge * math.exp(-265*t)
        elif source == "synth:paper":
            value = (.30*edge + .32*body) * math.exp(-13*t) * (.6 + .4*abs(raw))
        else:  # brief air movement, starting with the moving object
            value = .9 * body * math.sin(math.pi * i/count)**2
        yield value * min(1, (count-i)/48)


def write_mix(plan, outfile):
    fps = rate(plan)
    count = nearest(Fraction(plan["durationFrames"], 1) / fps, SR)
    require(count <= SR*600, "Split long proof mixes into reels")
    samples = array.array("h", [0])*count
    for cue in plan["cues"]:
        require(cue["source"] in EFFECTS and cue["bus"] == "fx", "Unsupported cue")
        start, cut = cue_samples(cue["eventFrame"], fps, cue["transientOffset"], cue["trim"], SR)
        attack = start + nearest(cue["transientOffset"], SR) - cut
        gain = 10**(cue["gain"]/20)
        tail = nearest(cue["tail"], SR)
        require(0 < tail <= count - attack, "Tail exceeds project. Adjust the envelope.")
        for i, sample in enumerate(texture(cue["source"], tail)):
            value = samples[attack+i] + round(sample*32767*gain)
            require(abs(value) <= 32767, "Reduce overlapping FX gain")
            samples[attack+i] = value
    if sys.byteorder != "little":
        samples.byteswap()
    with wave.open(str(outfile), "wb") as out:
        out.setparams((1, 2, SR, 0, "NONE", ""))
        out.writeframes(samples.tobytes())
