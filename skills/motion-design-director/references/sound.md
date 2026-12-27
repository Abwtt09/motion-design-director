# Sound design and mix

## Cue the story

Listen through the actual recording. Edit for meaning, preserve natural breaths and timestamp clause boundaries, stresses and deliberate spaces. Mark each cue with a frame, source, license, bus, gain, envelope and tail. Align the audible transient with the event, compensating for any silence at the head of the sample.

| Event | Starting treatment | Sync point and restraint |
|---|---|---|
| A foreground edge passes or the camera travels | Short directional whoosh | Peak at fastest displacement and fade before the read hold. Skip for a gentle drift. |
| A mass settles or a decisive result arrives | Restrained impact | Align the transient with contact. Trim bass and tail if speech loses clarity. |
| A control responds or a marker lands | Dry click or soft tap | Place once at acknowledgment. Match material and distance. Avoid a click for every character. |
| Tension builds toward a reveal | Short riser | End just before the payoff and leave a little space. Remove if it fights an emphasized word. |
| Cut between real places | Room tone or location ambience | Carry sound before the image (J-cut) or beyond the cut (L-cut) when it helps continuity. |

## Mix and verify

- Separate voice, ambience, effects and optional music buses. Clean edits with short fades. Level the voice first, preserve consonants and intelligibility, then introduce ambience and effects from silence. Use original or properly licensed material within usage rights. Never rip, reconstruct or sample a reference soundtrack. Preserve an intentionally silent brief.
- As an audition starting point compare short-term levels on comparable windows. Try the bed 12–18 dB below active speech, then listen. If needed automate another 3–6 dB of ducking across phrases with a short lead and a smooth 150–350 ms recovery. These are relative adjustments, not delivery loudness targets. Reduce competing midrange or mute the effect before boosting speech.
- Keep impact transients below distracting levels. Check overlaps in mono, on headphones and through a phone speaker when available. Listen quietly to the densest sentence. If a word disappears, adjust the cue, level or frequency balance. Recheck the whole phrase.
- Measure the final file against supplied loudness and true-peak specs. Keep headroom for encoding, avoid clips and audit sync, tails, channel layout, clicks, abrupt cuts and unexpected silence after compression. Replay the export at normal speed. Log measurements and exactly what was heard. If audio cannot be checked, mark it unverified and withhold full approval.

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

For each revision derive cues.csv from validated events, not from the last exported mix. Resolve each cueId to beatId and eventId. The local test uses the motion settle frame. Production events may include response, impact and peak velocity. Record source, license, attribution, handoff, bus, gain in dB, envelope, eventFrame, transientOffset, trim, tail, ducking and review. Offset, trim and tail are seconds. Keep the sample clock for mixing.

At 30 fps the contact at 126 lands at 4.20 seconds. With 80 ms of head silence and zero trim, start at 4.12 seconds. At 48 kHz that is sample 197760, with the attack at 201600. Subtract any existing trim from the transient delay. If a cue would start before zero, increase head trim by the deficit and start at zero. Never trim the attack. Recheck the tail and waveform after encoding. Distinguish measured sample peak, true peak and listening judgments. A silent plan must remain silent.
