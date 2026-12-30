# Arabic editorial motion · خلّ الحركة تشرح الفكرة

Use for Arabic motion graphics, a presenter with graphics, product demonstrations, or a brief asking for this reference. Keep the owner's voice and identity. A style reference cannot supply product facts, logos, fonts or a soundtrack.

## Visual study

[TRQ Agency AI · Dhj6Dp2pzj1](https://www.instagram.com/reel/Dhj6Dp2pzj1/) · sampled visually on 2026-12-31. Approximate player positions in a roughly 49 s reel. The displayed composition was close to 4:3. The samples establish visible states only. Audio, exact edit points, easing, typeface, software and source frame rate were not verified. No source frames or sound are bundled.

| Sample in seconds | Visible evidence | Decision to test in a new piece |
|---|---|---|
| 0.16, 0.97, 1.77, 2.53 | Large Arabic lettering occupies two levels. A much smaller line uses a blue word. A pointer and bounds appear. On dark, a dim phrase sits above bright new type. | Start on meaningful ink. Recompose one phrase using its baseline as the pivot. Dim old information only after the next fact is legible. |
| 6.80, 7.02–7.18 | Saturated editor view, then small clock faces around a central Arabic phrase on a pale field. | Draw a family of objects related to the noun. Reserve a quiet reading zone and promote one object into the proof. |
| 13.45, 14.19–14.94 | A laptop scene changes to displaced keycaps at different depths, a colored line of type and opposed arrows. | Set a near, hero and far plane. Move one foreground silhouette across a cut. Keep the proof sharp and clear of the crossing. |
| 20.42, 21.21, 22.08–22.88 | Large words take turns over the editor. «الخلفية» changes contrast as the picker and field change. | Use one project event for the control, actual result and word accent. Show enough of the before state to understand the change. |
| 23.68–25.48, 31.90–34.58 | Type flanks a centered presenter. A circular portrait and folders appear, later a tighter view follows a cursor to a control. | Block face, hands and destination first. On portrait screens move the secondary phrase above or below. Let the destination settle before contact. |
| 36.36–37.39 | Fine guides and paper texture. A dark word remains as a second line gains a rust accent. | Preserve the first word's position. Introduce the relation with a second, intact line. Use a single accent role. |
| 43.28–45.77, 47.57–48.45 | Earlier results return in six panels. Later a hand-drawn swipe highlights a word below the face. | Recall only proofs already seen. On a phone try two large results on one scale. Keep the ending readable on its own. |

## From brief to shot

1. Write the one change the viewer should understand. Pick its Arabic verb, the object it acts on, and a property that must stay fixed. Choose one or two rows above that help the brief. Change the subject, composition, staging and sequence.
2. Draw three stills at delivery size. Show the initial relationship, the instant the cause is visible, then its consequence. Hide captions and inspect the change. If only the words show what happened, redesign the action. Bring the words back and confirm they add meaning.
3. Set a shared event frame E for each cause. On a 30 fps sketch, approach during E−12…E−2, contact at E, response E…E+9, small follow-through by E+14, then a clean read. Convert offsets by seconds to the actual frame rate. Retime to recorded speech, physically plausible travel and a real phone read. These are starting values for a new design.
4. Treat joined Arabic words as shaped runs. Use a mask, a new line or an alternate fully shaped word. Keep dots, vowel marks, ascenders and descenders inside the mask on the settled frame. Set numeric expressions in their own LTR run. Test a late font load and the widest real value. Fit width by measuring the rendered line. If shrinking hurts readability, reflow.
5. Pick one lead action per interval. Hold adjacent elements still or reduce their contrast. Carry one object, gaze point or guide through a change of scale. A foreground blur must resolve before a new claim. Remove decoration that competes with the pointer, face, headline or result.
6. Watch muted at actual size. Compare the strongest alternative by changing just one variable, such as a moving versus fixed number. Keep a specific reason with the time range in the [review](../templates/review.md). Then spot effects on meaningful contact, drag or release. Keep the reading hold quiet. No music, including embedded source audio.

### Translate the verb

| Brief | Visible cause → consequence | Protect |
|---|---|---|
| «كم تبعد؟» | A route draws from a verified pin. A distance label resolves at the destination. | Accurate road path, units, attribution and time source. No invented pin. |
| «رتّب الطلبات» | A real filter receives focus. Matching rows move together. The verified count settles on the same baseline. | Same record IDs, accurate result and legible app state. |
| «ينطوي» | Show hinge position, then rotate the lid on its real axis. Move the highlight with the changing surface normal. | Product proportions, contact shadow and a quiet closed pose. |
| «تغيّر الشكل» | Separate two halves along a seam and rejoin the same material. Leave area fixed. | Geometry, the invariant number and an equal-scale closing comparison. |

## Editable original exercise

Open the [Arabic player](../studio/editorial.html) locally. Change the square side, step with arrows or jump to a hold. The [scene](../studio/editorial.js) is independent of the project planner. Its 10 s, 30 fps timeline uses a 9:16 layout. The study illustrates geometry, with no real survey or claim about land subdivision. Never insert sample figures into a client project.

| Frames, inclusive | What to inspect |
|---|---|
| 0–52 | Whole-word reveal and a pointer choosing a square. Do the surrounding shapes leave the question clear? |
| 53–116 | The selected shape becomes the measured square. Verify dimension labels and the first area hold. |
| 117–178 | A seam exposes the moving half. Follow its lift, lateral slide and descent. The camera widens. The area stays legible on the same baseline. |
| 179–221 | The two halves meet and the dimensions change. Read the rectangle before the next move. |
| 222–299 | Compare both outlines at the same scale. For side 20, check 20 × 20 = 40 × 10 = 400 square metres. |

The browser preview is silent. The [offline renderer](../scripts/editorial.cjs) adds isolated synthesized effects using [foley](../scripts/foley.py). From the skill folder, choose a fresh output path in an existing project directory outside the skill. Use Node 18.3+, a locally resolvable `@napi-rs/canvas`, FFmpeg with libx264 and Python 3.10+ for effects. The study prefers Noto Naskh Arabic and Noto Sans Arabic locally. Check the actual type on each renderer, especially if it falls back.

```sh
node scripts/editorial.cjs ../study.mp4 --side 20
node scripts/editorial.cjs ../silent-study.mp4 --side 32 --silent --draft
```

Even sides 10–50 are supported. The full render is 1080×1920. A draft is 540×960. Silent exports omit audio. Reuse the relationship between the word, geometry and event in the production engine. Set new timings, colors, motion paths and copy for the brief.

## Compare a reference and a revision

Use the [timing comparison tool](../scripts/reference_compare.py) only with authorized local video files. It requires FFmpeg, ffprobe and Pillow. For a link-only study, record visible states and estimated times manually. Avoid claiming an automatic comparison in that case.

```sh
python scripts/reference_compare.py ../source.mp4 ../cut.mp4 --ref-start 0.5 --ref-duration 2 --work-start 1 --work-duration 2.5 --samples 96 --output ../study.json
```

Match the same action in each clip. Use independent ranges of 0.05–60 s and 16–240 samples. Inspect `change_peaks` and `quiet_holds` on each timeline. Compare progress fractions and seconds. Optional `--sheet ../private.png` writes ten paired images containing source frames. Keep that sheet private and out of deliverables. Omit both output flags for metrics on stdout only.

Inspect actual movement near each peak. A change of lighting may dominate the RGB difference. Fine text can move below the quiet threshold. Sample times lie on a requested grid and can repeat source frames. Check the eye path and reading time manually. If the word is late, adjust its mask or the carryover pose, render the same excerpt again and log the before/after time. Never optimize for a matching curve or score.
