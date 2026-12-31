# Delivery quality gate

Before approval, inspect playable video or composition and compare with the project brief plus reference audit. A 9:16 render with slides, even if text and colors are accurate, is not sufficient.

## Non-negotiable checks (any failure blocks "final")
- No music anywhere in the edit, packaged project, hidden clips or exported tracks. Inspect the source inventory and timeline. Listen to every delivered mix. Exclude music in footage, stock templates and effects that create a musical pattern. Verify deliberate silence where selected. If a required listening check cannot run, mark it unverified.
- Visual facts match the current brief and verified sources. Check the exact product, UI state, pricing, results, contact, data transformations and qualifications. For property also check location, area, classification, rental numbers, derived per-m² and yield. Accurate final figures after animation and correct units/currency.
- Use actual source imagery for factual property claims; clearly label concepts. Do not invent a finished building, survey boundary, route or time. Preserve maps' required attribution; verify destination labels and that estimates are marked.
- Official logo unmodified, actual typeface/palette when available. Arabic text joins, RTL, punctuation, units, phone numbers and labels render properly; contrast sufficient; no lost glyphs, unreadable text, clipped safe areas or accidental overlap.
- Clean readable CTA, all approved destinations and labels where required; no accidental overlay by Reel controls.
- No placeholders in final, broken media, missing font, unexpected black frames, abrupt truncation, off-screen assets, unintentional flicker, wrong aspect ratio or silent video when audio required. Verify export length, fps and resolution if applicable.
- Do not claim rendering, audio inspection, full-reference analysis, or local asset review if not done.

## Creative review rubric

Target **90/100**. Award whole points only for reviewed evidence. Identify the frame or time and observed result behind each mark. Use the rubric as a diagnostic. For unreviewed categories mark “unverified”, leave the total pending and withhold approval. For a silent brief verify the absence of audio and the visual rhythm. An intentional locked camera can earn full points.

| Criterion | Max | Evidence to inspect |
|---|---:|---|
| Originality | 10 | An original visual mechanism specific to the actual message. |
| Art direction | 10 | Coherent identity, material, palette, light and contrast. |
| Storytelling | 10 | Clear subject, action, visible proof and payoff without sound. |
| Composition and type | 10 | Focal hierarchy, readable holds, Arabic joins, correct numeric runs and safe areas. |
| Motion | 15 | Weight, acceleration, clean arcs, purposeful secondary motion and stable rests. |
| Camera and depth | 10 | Appropriate space, perspective, shadow, occlusion and continuity. |
| Editing and pacing | 10 | Motivated transitions, meaningful variation, adequate reading time and natural speech. |
| Sound design and sync | 10 | Music-free sources, relevant effects, verified timing, intelligibility and silence. |
| Viewer engagement | 5 | A testable reason to watch and an earned reveal. Do not invent performance metrics. |
| Technical execution | 10 | Valid media, consistent seeks, sync, source editability, export parity and final-frame integrity. |

If a score is low, name the failing frame(s)/timestamp(s), fix the specific visual or motion issue, then repeat the review. Do not let a numerical score override critical facts or verified defects.

## Reference-led review

For [Arabic editorial motion](arabic-editorial.md) and similar work, point to the cause, consequence and stable visual anchor at specific times in the actual cut. Inspect the frame before contact, contact, first response and settled read. Verify the Arabic in the export, including dots, joins, diacritics and number direction. Compare an alternate take on a muted phone-sized viewport. Record the specific change retained. If local files are available, use the [comparison tool](../scripts/reference_compare.py) to locate moments for inspection. Verify each by eye. Pixel changes alone cannot establish legibility, quality or sync.

## Practical visual review
- Open the project preview if appropriate and inspect playback at normal speed. Check actual transition midpoint and start/end, each shot hold, data frames and CTA. Test against the final target size including Arabic rendering.
- If local MP4: use contact_sheet.py from the skill to inspect time-spaced frames or specified beats. Play the result separately for motion and audio; a contact sheet cannot establish easing or mixing quality. Check metadata using ffprobe as needed.
- Compare the new output with the same brand’s prior releases at similar complexity: Is the hierarchy clearer? Is the hero more specific and dynamic? Do visuals communicate instead of just listing? Is motion more expressive yet credible? If not, revise.


## Required release procedure

1. Inspect the real composition and exported file. Watch the entire cut at normal speed and at phone size with the intended platform overlays. Check the muted read, contrast on moving backgrounds, eye travel, frame cadence, camera continuity, focus and readable holds. Step through the opening, each transition start/mid/end, fastest movement, longest hold, dense information, final action, map if present and last frame.
2. Verify that the active owner's words, assets, palette, logo, contacts and voice are the only ones in picture, audio, captions, hidden comps, filenames and source package unless co-branding is approved. Confirm license scope, factual accuracy and disclosure legibility. Reject foreign defaults, unlicensed substitutes and accidental disclosure of client information.
3. For a local MP4, run from the skill root using Python, ffmpeg, ffprobe and Pillow.

   ```sh
   python scripts/contact_sheet.py "/path/to/video.mp4" --output "/path/to/contact-sheet.jpg"
   ```

   For a technical report run the [render auditor](../scripts/render_audit.py). Replace example expectations with the actual brief. Use `--audio none` to require no audio streams or `--audio silent` to permit digital silence. Omit the peak ceiling unless the delivery spec sets one.

   ```sh
   python scripts/render_audit.py "../geometry.mp4" --size 1080x1920 --fps 30 --frames 240 --duration 8 --audio active --audio-streams 1
   ```

   Inspect the JSON and exit code (0 match, 1 mismatch, 2 error). The report checks the first video stream, average rate, decoded frames, container duration and the loudness and true peak of each audio stream. Null loudness can mean a short or quiet file. These measurements cannot establish that an active mix is music-free.

   Add `--times 0,1.2,5,7.5` to the contact sheet command for chosen beats within duration. If unavailable, use equivalent frame inspection in the editor and disclose gaps. Review the final frame directly since the sampler stops short of EOF. Stills never prove timing or sound.
4. Listen to the complete encoded mix. Verify intelligibility, effects sync, dynamics, peaks, fades, tails and channel layout. For requested silent work score intentional silence by checking the silent output and the readability of visual rhythm. Do not award a sound score for unheard required audio.
5. Check playability, dimensions, codec, fps, duration, intended audio streams and caption timing. Reopen or relink the editable source and inspect its controls. Compare the preview with export, including random seeks for coded animation.
6. Record evidence in the review template. Any hard failure, unverified required check, or verified total below 90/100 blocks final approval. Identify the frame or cue, repair the source, re-export, inspect the affected section and watch the new export in full again. Never certify a plan, screenshot or unrendered composition as finished video.
7. Hand over the editable project, relinkable permitted assets, required export variants and necessary instructions. Note exceptions such as licensed assets that must be locally relinked. If something prevents final output, state the missing input, work completed and review limits explicitly.
