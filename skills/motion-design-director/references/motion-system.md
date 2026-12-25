# Motion system: design language and implementation recipes

## 1. Art direction: premium, editorial, spatial
- Use deliberate visual hierarchy: one unmistakable hero, one primary type block, one accent or supporting element; avoid a constellation of tiny equal elements.
- Design on a 1080×1920 vertical canvas for Reels unless specified otherwise. Use a practical 30 fps baseline if compatible with existing project and footage; use site-specific format/safe-zone checks where necessary. The existing project and explicit brief win. Keep top/bottom interface zones and right-side controls clear; as an initial review guide, keep critical text in x=100–900 and y=230–1570 until actual target UI safe zones are checked. Give mandatory attribution enough contrast and space, and do not hide critical data to satisfy margins.
- Create foreground, hero/midground, and background layers. Use depth through occlusion, shadows, scale, perspective, physically plausible light, texture and restrained atmospheric depth. Use a coherent key-light direction across a scene. Use the active brand’s contrast, palette and materials. Give accents an information role. Inspect contrast over the brightest and darkest moving frames.
- Use typography as an object: reveal it from behind the hero, pin it spatially to a model, use foreground text on an intentionally clean plane, or let a dominant number drive the layout. Keep Arabic shaping intact; reveal by whole word/line masks instead of splitting individual Arabic letters. Animate numerical values independently without losing unit/currency alignment.
- Avoid gratuitous video-game HUDs, gradients everywhere, generic glass cards, neon outlines, excessive glow, emoji, gratuitous spinning and endless zoom. Do not substitute a dark background and a card for art direction. Use when semantically appropriate, not as default.

## 2. Motion vocabulary (suggested defaults, not extracted measurements)
Design in seconds, convert to whole frames at project fps; use short accents and longer readable holds rather than arbitrary equal scene durations. Make exact timing relative to narration and shot intent.
- **Mask/word reveal:** 0.25–0.45s; animate mask or clipped container with 18–48 px translation and smooth deceleration. Use separate text lines/whole words; do not break Arabic joins. Hold after reveal to read.
- **Hero reveal:** 0.45–0.9s; start slightly occluded, 0.92–0.98 scale or off-plane, move to final stage with restrained overshoot if physically appropriate, settle. Secondary layers enter 0.08–0.16s later; avoid all layers popping simultaneously.
- **Counter:** 0.45–0.9s for simple number reveals; animate toward the exact fact using eased progress, preserve formatting and units, hold the final value. For large prices, prefer intentional final reveal and supporting currency over a noisy slot-machine effect.
- **Parallax camera:** one motivated push 2–8% or lateral drift through a 1.5–4s visual beat. Foreground moves farther than the background; natural perspective and shadow. Use continuous moves only when they enhance reading or show spatial relationship. No unmotivated Ken Burns on every still.
- **Object interaction:** let a keyword or number respond to a real gesture or data change. Match the final shape to the next shot.
- **Transitions:** use motivated match-shape cuts, foreground wipe/occlusion, camera continuation, scale/position match, or quick hard cut on a meaningful beat. Use 0.2–0.55s overlaps selectively. If motion blur is needed, use limited directional blur during the fastest interval and sharpen before the read hold. No generic dissolve between every scene.
- **Finish:** close on a confident stable composition; animate only the necessary logo/CTA entry, then hold 3–5s if video duration allows. Keep each required action and channel separately scannable.

## 3. Ease curves and deterministic code
These are suggested starting curves, not measurements of the reference clips.
- Strong deceleration for entrances: cubic-bezier(0.16,1,0.3,1); deliberate camera pan or move: cubic-bezier(0.65,0,0.35,1); fast emphasis: cubic-bezier(0.22,0.9,0.26,1).
- Very restrained spring only for lightweight physical objects; never bounce Arabic headlines, prices, location labels or key legal information.
- In Remotion, derive every property from the local frame and fps using interpolate(), spring(), Easing or equivalent. Clamp ranges; make all states renderable at arbitrary frame/seek. Use Sequence or equivalent for offsets.
- Example pattern (adapt to current Remotion version/module structure; not a standalone project):
  ```tsx
  const duration = Math.max(1, Math.round(fps * 0.42));
  const p = interpolate(frame - start, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.30, 1),
  });
  const y = (1 - p) * 32;
  // Parent masks the reveal. Animate the complete text line, not individual Arabic characters.
  const transform = `translate3d(0,${y}px,0)`;
  ```
- Keep animated components reusable but compositions bespoke: `HeroStage`, `WordMask`, `NumberReveal`, `DepthCamera`, `ContactEnd`. Prefer existing project's names and conventions. Store verified data separately from visual styling and timing.
- Compose shot stages from actual assets and source paths. Use local brand assets; render with testable fallbacks only when disclosed. If 3D engine is appropriate, prefer the project's existing engine; retain explicit camera transforms, stable perspective, lighting and shadow. Avoid a random AI-generated illustration as a substitute for all shots.

## 4. Narration and sound
- Listen to supplied narration, timestamp semantic clauses and emphasized words. Make the most revealing motion align with the stressed word, not merely the beginning of a scene. Allow readable holds between accents. Do not force frantic edits onto dense information.
- Match SFX to actual events: soft directional sweep for a camera move, restrained short impact for a model landing or value reveal, lighter tap for a confirmed selection; no SFX pile-up or loud gimmicks. Use silence/space intentionally.
- Maintain a clear speech-first mix; duck licensed/background music beneath narration. Avoid clipping, clicks, abrupt audio cuts. Confirm the final audio by listening when possible.
- For a direct preview or comparison where audio is inaccessible, describe the proposed sound cues as recommendations, not as observed properties of the references.
