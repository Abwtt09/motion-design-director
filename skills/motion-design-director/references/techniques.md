# Motion techniques

Use one dominant movement and at most a few supporting accents per beat. Choose a method for the relationship it reveals. Suggested times are starting points, never measurements of the studies.

## Typography and masking

- Shape the final text with its actual font, language, paragraph direction and weights before animating. For Arabic, preserve joins, ligatures, diacritics and bidirectional punctuation. Isolate phone numbers, Latin terms and quantities with their units in their natural direction. Check mixed lines visually at delivery size.
- For kinetic typography mark the stressed word, reserve space for the longest shaped line and animate complete word or line groups in reading order. Use a stationary baseline and stagger secondary emphasis by 0.08–0.16 s if speech permits. Never partition Arabic into individual glyphs, reverse the string or simulate tracking by inserting spaces.
- For text masking, reveal the shaped layer through a matte related to the hero edge. Allow overscan for ascenders, descenders and marks. Move the group 18–48 px at 1080-wide resolution over 0.25–0.45 s, decelerate and hold sharply. Inspect clips on the first, middle and last visible frames.

## Position, shape and time

- **Object tracking.** Choose a textured feature or a plane. Track forward and backward from a clear reference frame. Use translation/scale/rotation for a rigid point or four-corner perspective for a plane. Parent the label via an offset null. Map source coordinates through stabilization, crop and output transforms exactly once. Roto foreground occlusion, split at cuts, re-anchor after occlusion and hand-correct drift. Keep type readable even if the leader tracks rotation.
- **Match cut.** Choose a common shape, direction, size, gaze or gesture. Mark the contact frame in both shots. Align anchor positions and outgoing/incoming velocity before cutting. A hard cut on the action often needs no overlap. For a hidden cut, cover the frame with a foreground edge and reveal the new subject along the same vector.
- **Morph.** Use for genuinely related shapes or states. Normalize path origin, winding and point correspondence. Interpolate matching control points on eased progress. Inspect the midpoint for folds or accidental symbols. If topology changes, use occlusion or a match cut. Keep protected logo outlines, factual geometry and live glyphs intact.
- **Speed ramp.** Mark the source action peak and desired output frame. Map output time to source time by integrating the intended playback rate. Pin both endpoints and keep time monotonic unless reversal is intentional. Ramp during motion, restore normal speed for proof, read holds and speech. Check cadence, duplicate frames, warped edges and sound sync. Preserve clean handles or cut instead of forcing interpolation.
- **Parallax and camera movement.** Lay out near, hero and distant planes with enough edge bleed. For translation, projected displacement scales with inverse depth. Use one camera instead of mismatched layer eases. Track the focal point through a 2–8% push or short truck. A pan changes direction, a dolly changes perspective, a zoom changes framing. Choose the one that explains the relationship. Settle before reading.
- **3D reveal.** Set scale, support plane, key and fill, shadows and camera target. Confirm the silhouette at the start and finish. Reveal by traveling past an occluder, lifting a real part along its axis, or shifting focus. Use a light sweep to indicate material only where physically credible. Bake simulations deterministically and review contact shadows, clipping, lens changes and motion blur. Do not invent product internals.

## State and information

- **UI interactions.** Mark start bounds, target bounds, trigger, acknowledgment and final state. For a shared element animate inverse translation and width/height ratio to identity on the final layout. Re-render live text at final size instead of squeezing it. As a design study try 0.08–0.14 s down/up feedback and 0.18–0.35 s state resolution. Preserve the actual product behavior in a factual demo.
- **Data visualization.** Check units, period, denominator, baseline and provenance. Map a value to position with (value − min) / (max − min) on a shared scale. Handle the equal-domain case explicitly. Use zero for ordinary bar baselines. For proportional circles, scale area with value, so radius follows its square root. Reveal the comparison, label the difference and hold the exact result. Keep estimates distinct and avoid animating through invented historical data.
- **Meaning-led transitions.** Use a cut for contrast, a match for continuity, occlusion for a change of setting, a mask for discovery, and a sound bridge for anticipation or aftermath. If the viewer cannot say what two shots share, test a clean cut before adding an effect.

## Frame contract for code

Use the timeline's exact frame rate. Convert absolute cue seconds with round(t × fps) once. Keep intervals [start, end) and assign remainders at the sequence boundary. To include both endpoints in N visible frames, sample i / (N − 1) for local i, with N = 1 showing the final state. Otherwise define explicit start and settle frames and keep the settled frame visible before cutting.

Compute every property from local frame, immutable inputs and a fixed seed where needed. Pin fonts, media, random seeds, camera and simulation caches. Avoid timers, live network variation, uncontrolled CSS transitions and previous-frame dependencies. Test a random seek, reverse seek and sequential render of the same frame. Compare geometry, text, content and timing. Make matte bounds, delays, easing, data, sound markers and scene order editable.

## Arabic proof pass

Load licensed font weights before measurement. Verify glyphs, connected joins, punctuation, ascenders, descenders, marks and baseline. Set paragraph direction, isolate mixed runs with bidi isolates or bdi and keep number plus unit together. Preserve the approved digit style. Mask only shaped groups. Use semantic line breaks and recompose when tight. Keep captions editable and complete when required. Measure reading time from first sharp visibility to first obstruction. Test a long three-line wrap plus «مَسار التجربة», «الطلب AX-204 جاهز», «المساحة 8,385.5 م²», «السعر 90,000 ر.ع.» and «نسبة الإنجاز 75%». These are artificial type checks only.

Solve the cubic Bézier x component for its time parameter, then evaluate y. Pin endpoints. Use the [project clock](studio.md) consistently for cuts and adapter sequences.
