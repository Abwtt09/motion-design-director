# Delivery quality gate

Before approval, inspect playable video or composition and compare with the project brief plus reference audit. A 9:16 render with slides, even if text and colors are accurate, is not sufficient.

## Non-negotiable checks (any failure blocks "final")
- Visual facts match the current brief and verified sources. Check the exact product, UI state, pricing, results, contact, data transformations and qualifications. For property also check location, area, classification, rental numbers, derived per-m² and yield. Accurate final figures after animation and correct units/currency.
- Use actual source imagery for factual property claims; clearly label concepts. Do not invent a finished building, survey boundary, route or time. Preserve maps' required attribution; verify destination labels and that estimates are marked.
- Official logo unmodified, actual typeface/palette when available. Arabic text joins, RTL, punctuation, units, phone numbers and labels render properly; contrast sufficient; no lost glyphs, unreadable text, clipped safe areas or accidental overlap.
- Clean readable CTA, all approved destinations and labels where required; no accidental overlay by Reel controls.
- No placeholders in final, broken media, missing font, unexpected black frames, abrupt truncation, off-screen assets, unintentional flicker, wrong aspect ratio or silent video when audio required. Verify export length, fps and resolution if applicable.
- Do not claim rendering, audio inspection, full-reference analysis, or local asset review if not done.

## Creative review rubric (score 0–4 each; require ≥24/28 with no dimension <3)
1. **Hook and visual storytelling:** first beat attracts attention with a subject-specific visual; story develops and proves its claim.
2. **Art direction:** coherent active identity; purposeful lighting, materials and spatial depth; no generic slides/card wallpaper.
3. **Composition and typography:** focal hierarchy, varied framing, short high-impact headlines, including intact Arabic where applicable, clean data, visual words and objects integrated.
4. **Motion and camera:** designed acceleration/deceleration, coherent depth/camera, varied but controlled motions; motivated transitions; no repetitive slow unmotivated pans.
5. **Pacing:** visual changes match narration, readability and information density; no dead time/overloaded montage. Strong holds only when reading or for deliberate dramatic effect.
6. **Sound:** voice clarity, suitable licensed music and meaningful restrained accents; no avoidable clips, overlaps or unintentional silence. If audio is inaccessible, mark this dimension unverified and do not claim full score.
7. **Originality and execution:** original hero scenes, specific to the project, with creative solutions that improve prior work rather than copy the references or merely swap text into a template.

If a score is low, name the failing frame(s)/timestamp(s), fix the specific visual or motion issue, then repeat the review. Do not let a numerical score override critical facts or verified defects.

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

   Add `--times 0,1.2,5,12.5` for chosen beats within duration. If unavailable, use equivalent frame inspection in the editor and disclose gaps. Review the final frame directly since the sampler stops short of EOF. Stills never prove timing or sound.
4. Listen to the complete encoded mix. Verify intelligibility, effects sync, dynamics, peaks, fades, tails and channel layout. For requested silent work score intentional silence by checking the silent output and the readability of visual rhythm. Do not award a sound score for unheard required audio.
5. Check playability, dimensions, codec, fps, duration, intended audio streams and caption timing. Reopen or relink the editable source and inspect its controls. Compare the preview with export, including random seeks for coded animation.
6. Record evidence in the review template. Any hard failure, unverified required check, score below 3 in any dimension or sum below 24/28 blocks final approval. Identify the frame or cue, repair the source, re-export, inspect the affected section and watch the new export in full again. Never certify a plan, screenshot or unrendered composition as finished video.
7. Hand over the editable project, relinkable permitted assets, required export variants and necessary instructions. Note exceptions such as licensed assets that must be locally relinked. If something prevents final output, state the missing input, work completed and review limits explicitly.
