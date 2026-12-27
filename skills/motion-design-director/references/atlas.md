# Motion atlas

Open [the local gallery](../studio/gallery.html) directly in a current desktop browser with Canvas 2D support. Keep the studio files together. There is no setup, account or network request. The gallery starts paused, switches between Arabic and English, and plays only the selected study and its optional quiet comparison.

## Choose by evidence

| Viewer needs to see | First family to search | Stop if |
| --- | --- | --- |
| A single stressed word | text | A mandatory line becomes hard to read |
| One actor retains identity | ui | No confirmed state or stable ID |
| A difference on a common scale | data | Missing denominator or mismatched units |
| Continuity across a new shape | shape | Protected or mismatched topology |
| Contact or a new function | product, physics | Unseen geometry or an invented response |
| Where the subject is | space, camera | Missing licence, geometry or attribution |
| What is in front | depth | Layer order or light is inconsistent |
| Small motion around fixed copy | secondary | It competes with the message |

Use the category tabs to distinguish motion, transitions, looks and scenes. Search by Arabic or English title, key, English goal or requirement. Combine element, weight, preview duration, language and engine filters. A filter applies to the list. Choose an item to replace the current study. The address fragment identifies the selected study across sessions.

The five comparison studies are [Morph](../studio/gallery.html#shape.morph), [Overlap](../studio/gallery.html#ui.overlap), [Bounce](../studio/gallery.html#physics.bounce), [Anticipation](../studio/gallery.html#physics.anticipation) and [Wiggle](../studio/gallery.html#secondary.wiggle). Replay, step one frame, switch speeds and jump to settlement. Inspect the read hold after settlement. The strip samples exact fractions of **motion**, including subframes. Clicking a phase selects the nearest frame at 30 fps. The two PNG controls export the current main frame or the five-phase strip locally. No media is included in the package.

## Reuse a record

The [study definitions](../studio/atlas.js) contain the reusable geometry, record builders and individual draw functions. The full record drawer resolves inherited defaults. Use a stable ID in direction notes and translate the relevant properties into the chosen production workflow. For example, open the gallery and run this in the browser console to inspect a light detent with less travel beyond the stop.

```js
const spec = MotionAtlas.entries.find(x => x.id === 'physics.bounce')
console.log(spec)
MotionAtlas.draw(document.getElementById('study'), spec.id, spec.peak, 'ar', false, {ratio: 0.04})
```

The arguments are canvas, ID, local progress including hold, language, quiet flag and optional bounded values from `parameters`. The normal controls resume the original settings. Every board is 720 × 408 design units including a prototype label. Use proportional canvas sizes. The global scale changes the whole drawing around the board centre. Keep scale at 1 to evaluate an occlusion. Changing the overlap gap inside its demonstration window can leave extra hold time. Recalculate the channel ranges with `MotionAtlas.overlap(18, gap)` when adopting a different gap.

- A study spans `frames` frames. Use `i / (frames - 1)` for local frame i. The first settled frame is `move`. Fractional keys are relative to the whole study. Peak is an editorial inspection point, such as the maximum rebound or preparation extreme. It is not a measured audio transient.
- Spatial uses cubic-bezier(0.65,0,0.35,1) and entry uses cubic-bezier(0.16,1,0.3,1). Individual functions can add layer delays, clipping, explicit steps or raw-time phases. Recover the exact trajectory from the draw function. See the [motion system](motion-system.md) for production timing and [techniques](techniques.md) for shape, data, text and camera safeguards.
- Transition overlaps count raw shared frames only. Hard cuts spend no overlap even though the board includes entry and exit handles. A scene's short hold is for inspection. Retime actual copy to the approved reading window.
- All drawings are synthetic and silent. Cue fields describe optional production decisions. Speaker reserves mark layout space. Camera diagrams illustrate projected relationships. Use real views for new angles, verified data for maps or comparisons and an approved font for delivery. Do not transfer study colours, wording or measurements into a client identity.
- Canvas is the gallery preview engine. The engine filter tests preview availability for **these definitions**. Separate project adapters do not establish atlas-wide rendering support. Recheck chosen shots at delivery scale and speed in the requested renderer.

