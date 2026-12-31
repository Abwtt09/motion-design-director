# Sound design and mix

**No music.** Build rhythm from movement, pauses and editing. Allow only non-musical effects, natural acoustics, intentional silence and any supplied or explicitly requested speech. Never use songs, score, instrumental loops, tuned risers, musical logos, rhythmic hits, tonal ambience or a sequence that functions as a beat. Avoid BPM grids. Audit sources, templates, hidden and muted layers, drafts and every exported track. Retain originals separately. Use clean speech or picture-only working copies if the source contains music. Flag missing required speech when it cannot be separated cleanly.

## Cue the story

Listen through the actual recording. Edit for meaning, preserve natural breaths and timestamp clause boundaries, stresses and deliberate spaces. Mark each cue with a frame, source, license, bus, gain, envelope and tail. Align the audible transient with the event, compensating for any silence at the head of the sample.

| Event | Starting treatment | Sync point and restraint |
|---|---|---|
| A foreground edge passes or the camera travels | Short directional whoosh | Peak at fastest displacement and fade before the read hold. Skip for a gentle drift. |
| A mass settles or a decisive result arrives | Restrained impact | Align the transient with contact. Trim bass and tail if speech loses clarity. |
| A control responds or a marker lands | Dry click or soft tap | Place once at acknowledgment. Match material and distance. Avoid a click for every character. |
| Tension builds toward a reveal | Very short noise-only air displacement or silence | End just before the payoff and leave a little space. Remove if it fights an emphasized word. |
| Cut between real places | Room tone or location ambience | Carry sound before the image (J-cut) or beyond the cut (L-cut) when it helps continuity. |

## Mix and verify

- Separate authorized speech, natural ambience and non-musical effects. Use no music bus. Clean edits with short fades. Level the voice first, preserve consonants and intelligibility, then introduce ambience and effects from silence. Use original or properly licensed material within usage rights. Never rip, reconstruct or sample a reference soundtrack. Preserve an intentionally silent brief.
- As an audition starting point compare short-term levels on comparable windows. Try the natural ambience 12–18 dB below active speech, then listen. If needed automate another 3–6 dB of ducking across phrases with a short lead and a smooth 150–350 ms recovery. These are relative adjustments, not delivery loudness targets. Reduce competing midrange or mute the effect before boosting speech.
- Keep impact transients below distracting levels. Check overlaps in mono, on headphones and through a phone speaker when available. Listen quietly to the densest sentence. If a word disappears, adjust the cue, level or frequency balance. Recheck the whole phrase.
- Measure the final file against supplied loudness and true-peak specs. Keep headroom for encoding, avoid clips and audit sync, tails, channel layout, clicks, abrupt cuts and unexpected silence after compression. Replay the export at normal speed. Log measurements and exactly what was heard. If audio cannot be checked, mark it unverified and withhold full approval.

## Build an action cue

Start in silence and add only the layers that clarify an event. Audition at picture speed. A distant event loses fine detail. For close work, let the material carry the cue. Pan gently toward a real source, preserve center speech, avoid stereo motion on every cut and recheck in mono.

| Physical action | Detail and timing | Remove when |
|---|---|---|
| Fast camera pass | A short airy texture across the visible occlusion. Place the loudest part near peak speed. | The camera only drifts, or the sound implies a cut that did not happen. |
| Metal latch or glass set down | Mechanical travel or cloth friction, one dry contact on the hard stop, then a short natural decay. Reject tuned rings. | It exaggerates weight or obscures an important word. |
| Paper map or traced boundary | Brief sheet friction at the fold, or a pencil stroke following a real edge. Leave measurement labels quiet. | The boundary is unverified or the motion is purely decorative. |
| Architectural mass | Low, irregular material friction for travel and an understated contact if the mass actually lands. | A diagram would be clearer with just the visual change. |
| Real setting | Verified clean room tone, air or distant waves for spatial continuity. Avoid background media, voices without consent or false location cues. | The location sound competes with the proof. |
| UI event | One dry acknowledgment when the state changes. | The next cue would repeat it, or it would simulate a success that has not occurred. |

Keep a project-local inventory with material, perspective, source, license, clearance, duration, transient and suggested usage. Organize chosen cues by event ID. Preserve originals. Apply fades and ducking to working copies only. Keep a clean version with no sound for the muted review.

## Local effects and silence

Open the scene editor, select one sound and gain, and apply. The preview mute controls playback only. To remove a cue choose Silence. In the CLI use a new folder for each revision:

```sh
python scripts/director.py new "../product" --demo product
python scripts/director.py edit "../product/plan.json" "../click" --beat b-01 --sfx click --gain -14
python scripts/director.py edit "../click/plan.json" "../quiet" --beat b-01 --sfx none
```

Use `contact`, `click` or `paper` for a short accent at the settled state. The `air` pass starts at motion onset. Both the preview and the local [noise generator](../scripts/foley.py) use seeded noise with distinct envelopes. These are auditionable sketches, not a full sound library. Check timing against the actual picture and replace mismatched cues with cleared material in the production editor. Leave the scene silent if it does not need a sound. Gain is -60 to 0 dB. A timing lock or recorded timing protects existing cues. Keep multiple layered cues in the editor or edit individual validated records. Review changed tails after retiming.

## Free sound effect sources

Use this list for non-musical effects when a brief calls for sound. Respect silence, voice-only work and client restrictions. Listen to the production audio first. Keep a clean real sound when it proves the action. For a missing cue, use the source that fits the event below. Prefer verified CC0 for ads and editable handoff, especially when credits cannot travel with the video. Never extract a soundtrack from a reference.

| Event | Where to look | What to audition |
|---|---|---|
| Button, switch, map pin or UI feedback | [Kenney UI Audio](https://kenney.nl/assets/ui-audio) · CC0 | Compare a dry click and a soft switch. Use one at the acknowledged state change. |
| Swipe, mask reveal, short rise | [Pocket Blips by Sheetwise](https://sheetwise.itch.io/pocket-blips-sfx) · CC0 | Try ui_toggle or transition. Choose a non-melodic sweep, use an individual file and skip the preview montage. |
| Tactile product detail, footsteps, door or paper | [UntamedPixels](https://untamedpixels.itch.io/gamesoundeffects) · CC0 collection | Match surface, weight and perspective. Retain the matching entry from LICENSES.txt. |
| Fast cut, camera move or object landing | Mixkit [whooshes](https://mixkit.co/free-sound-effects/whoosh/), [impacts](https://mixkit.co/free-sound-effects/impact/) and [cinematic effects](https://mixkit.co/free-sound-effects/cinematic/) | Try a short air pass or a muted hit. Use the [Sound Effects Free License](https://mixkit.co/license/) and [terms](https://mixkit.co/terms/). Free SFX allow commercial video without mandatory credit. Skip paid partner results. |
| Exterior, room or environmental bed | [Pixabay Sound Effects](https://pixabay.com/sound-effects/) · [license](https://pixabay.com/service/license-summary/) and [terms](https://pixabay.com/service/terms/) | Search quiet office, soft wind or distant waves. Use eligible effects in the creative mix without mandatory credit. No standalone redistribution. Avoid recognizable brands and voices. |
| Specific field recording or unusual material | [Freesound search](https://freesound.org/search/) · [licensing and downloads](https://freesound.org/help/faq/) | Filter for CC0 and verify the individual page. Try [Kinoton room tone](https://freesound.org/people/Kinoton/sounds/393574/). Downloads require sign-in. Use another source if unavailable. |

### Source, cut and hand off

1. For a video request, obtain the chosen effect through an authorized free download or an existing licensed library. Use only permitted access methods. No scraping, mass downloads, new accounts, paid upgrades or subscriptions. If blocked, try the next suitable free source or original foley. Never claim an effect was used if it was only suggested.
2. Recheck the actual item, creator, license version and intended use at acquisition. [CC0](https://creativecommons.org/publicdomain/zero/1.0/) allows commercial edits and sharing without required attribution. For [CC BY](https://creativecommons.org/licenses/by/4.0/), follow the item's exact license version and supply credit, source, license link, notices and changes wherever required. If credit cannot be retained, replace it. Exclude NC, Sampling+, personal-use-only and unclear licenses from ads. Reject embedded music, identifiable speech or third-party material with unresolved rights.
3. Audition shortlisted files against the picture and voice. Check attacks, tails, noise, loop seams and mono playback. Store the selected file locally in the project when allowed. Keep an editable cue on its own track, trim leading silence, align the transient to the event frame and replay the mix. Never fetch during frame rendering.
4. Log each used cue with the production worksheet. Record cue ID, frame, title and creator, asset URL and filename, license URL and version, retrieval date, evidence location, edits, credit placement and raw-file handoff permission. Include the required credit in the actual delivery. A private log alone does not provide public attribution.
5. Check export rights separately from sharing individual files. When raw redistribution is unclear, use an equivalent cleared CC0 cue or provide the official source and relink instructions. Keep stock files out of the skill and public repository. Unresolved rights or missing required credits block release.

## Event sheet

For each revision derive cues.csv from validated events, not from the last exported mix. Resolve each cueId to beatId and eventId. Local events use the start or settle frame according to cue type. Production events may include response, impact and peak velocity. Record source, license, attribution, handoff, bus, gain in dB, envelope, eventFrame, transientOffset, trim, tail, ducking and review. Offset, trim and tail are seconds. Keep the sample clock for mixing.

At 30 fps the contact at 126 lands at 4.20 seconds. With 80 ms of head silence and zero trim, start at 4.12 seconds. At 48 kHz that is sample 197760, with the attack at 201600. Subtract any existing trim from the transient delay. If a cue would start before zero, increase head trim by the deficit and start at zero. Never trim the attack. Recheck the tail and waveform after encoding. Distinguish measured sample peak, true peak and listening judgments. A silent plan must remain silent.
