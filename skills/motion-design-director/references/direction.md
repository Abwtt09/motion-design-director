# Creative direction and edit workflow

## Discover

- Extract the viewer, their starting belief, intended change and one action. Identify the channel, placements, aspect ratios, runtime, sound-on/off behavior and required deliverable. For a cutdown, mark what can be omitted without losing the proof.
- Inspect the brief, supplied script, recorded voice, rushes, stills, licensed brand assets, previous releases, working files, project instructions (including AGENTS.md), scripts, compositions, components, versions, tokens and prior exports. Preserve user edits with a versioned sequence or branch. Reuse the working project and its asset pipeline.
- Log source IDs, rights, restrictions, available resolution/handles, relevant time ranges, and status of each claim. Distinguish verified evidence, attributed claims, illustration and assumptions. Resolve material conflicts or omit the unsupported point. Inspect newly supplied reference footage end-to-end when possible. State evidence limits.
- Clear prior-job state, caches and defaults when changing projects. Maintain one explicit brand record per deliverable. Resolve copy, moves, logo, contact, hero paths and outgoing audio against it. Never use one brand as fallback for another. Keep data separate from styling and timing.

## Decide what to show

1. **Creative Direction.** Write one sentence connecting viewer need, truthful promise and on-screen proof. Choose a recurring shape, action or point of view, materials, light, type hierarchy, color roles, motion rule, rhythm, sonic texture and one deliberate restraint. If two routes compete, compare legibility, evidence, distinctiveness, cost and rights. Choose one.
2. **Storyboard.** Sketch in words or frames the opening image, change, result and exit for each shot. Show the most informative action early. Assign one focal subject, entry eye position, foreground, middle, background, lens/scale, light and next visual anchor. If the titles were muted, the visuals should still carry the point. Alternate detail and context with intention. Replace any repeated cards with a continuous transformation, demonstration, spatial comparison or real cutaway.
3. **Visual Beat Sheet.** Listen and mark the exact in/out of each clause, breath and stressed word. Place the movement's result on that word, start the move earlier and hold after it. Use a temporary spoken read or explicitly estimated ranges for a script, then conform to the actual recording. Without speech, anchor cuts to recorded actions, intentional silence or original sound cues. Assign separate shot and beat IDs when several beats live in one shot.
4. **Rough cut.** Test a grayscale or low-resolution sequence for readability, eye travel, momentum, clarity and time to read. Cut redundant motion before polishing. Review direction choices during the edit, especially AI suggestions. Reject anything that changes factual details, loses continuity or adds decoration without information.

## Choose the execution method

| Need | Starting point | Preserve |
|---|---|---|
| Dialogue, interviews, authentic action, editorial pacing | Existing nonlinear editor, e.g. Premiere or Resolve | Source timecodes, linked originals, handles, trims, J/L cuts and mix buses |
| Precision masks, typography, roto, tracking, UI | Existing compositing workflow, e.g. After Effects or Fusion | Live type, mattes, tracked nulls, keyframes, editable easing |
| Repeated data, multilingual versions, parameterized layouts | Project's renderer, e.g. Remotion | Local frame clock, props, reusable components, pinned versions, offline inputs |
| Camera travel, occlusion, real changes in viewpoint | Existing 3D scene or suitable engine | Geometry, lighting, materials, camera, passes and deterministic cache |
| Hybrid | Lock the timeline, exchange alpha passes or agreed mezzanines | FPS, color transform, alpha interpretation, audio sync and frame handles |

Select the least complex route that actually serves the shot. Use 2D for planar meaning, 2.5D for modest separation of credible layers, 3D for changing perspective or volume. Avoid stretching a flat image to simulate an orbit. For generated concepts, retain a clearly labeled source and editable compositing layers. Use approved tools, licensing, fonts, assets and map rights for the intended distribution. Check the project's installed version and current relevant documentation before using a renderer. Do not start trials, buy tools or add services unnecessarily.

Keep original files untouched and arrange editable tracks by scene, such as background, subject, matte, data, type, adjustment, logo, captions, voice, effects and music. Expose common timing, position and style controls. Package relinkable relative paths and document any licensed dependency that cannot be redistributed. Never bake the only copy of the title, data or mix into a render.
