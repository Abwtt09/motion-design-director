# Architectural flyover · من الواجهة إلى المخطط

Use when a film needs to explain a property through real camera movement, on-site dimensions or a day-to-evening return. Start with the verified feature and a specific viewer question. Use only the relevant techniques. Do not assume a villa, pool, garage or any other amenity exists.

## Reference study

[Ghaith · Content Lab, DhlPonLRXjc](https://www.instagram.com/reel/DhlPonLRXjc/) was sampled visually on 2026-12-31. Approximate player times from a 15.58 s vertical recording. The display contains an editor, a narrow property preview and changing ambient light. Analyze the property preview separately. Neither the UI nor the caption proves how it was produced. Original audio and exact interpolation are unverified. No reference media or audio are included.

| Approximate time | Visible evidence | Transfer to an original project |
|---|---|---|
| 0.45–2.63 s | The frontal house view brightens, large Arabic type meets the roofline and smaller copy resolves in the sky. The recording widens to reveal a monitor. | Design the silhouette and title together. Test a clean full-frame output. Keep the monitor only for a process story. |
| 3.37–4.73 s | An elevated neighborhood view gives way to a bright subject with a dim environment. A fine outline and dimensions appear. | Frame one truthful property first. Separate it from the surroundings by light and contrast. Keep the road and orientation readable. |
| 5.42–6.23 s | The side readings settle and the large area value resolves. | Project actual boundaries, hold the exact final area with its unit and avoid a second moving number competing for attention. |
| 6.95–9.15 s | The view becomes nearly vertical, the house smaller, and fine curved lines point to individual features. | Ease camera motion to a stop. Let each line start at its physical feature and end in clear screen space. |
| 9.82–11.43 s | Interior labels clear. Dotted connections extend beyond the site with time labels. | Treat accessibility as a separate data layer. Only include verified routes, destinations and travel times. |
| 11.84–13.37 s | The facade comes back. The sky shifts toward violet, warm interiors and the pool light up. Large type returns near the roof. | Match the architecture and return angle. Stagger sky, facade, practical lights and title to avoid a single flat color wash. |

## Production decisions

1. Audit the property. Establish the reference origin, world units, frontage, north, grade, model version, terrain and source rights. Check the plans against supplied elevations. Keep factual footage separate from simulations. Label illustrative scenes throughout, for example «تصوّر معماري». If given only an area, do not infer sides. A photograph alone cannot verify a roof or the hidden facade.
2. Rehearse in grayscale. Block a low three-quarter view and a high view of the same mesh. Keep one recognizable landmark in both. Use an actual 3D camera or matched authorized angles. Let the viewer follow the change in elevation. Reframe the property for portrait viewing and leave room for Arabic dots and descenders. Check perspective lines, clipped corners, near-plane intersections and horizon roll.
3. Choose a continuous action. For a facade-first reveal, pull away before increasing elevation. Arrest roll at the overhead pose using a stable right vector. Keep the target out of foreground trees. For a land-first reveal reverse the emphasis, ending on approved site potential. Shorten the move or cut on a matching edge if continuity would require invented geometry.
4. Use object masks and depth. Dim only the surrounding context. Keep the actual material colors, shadows and texture on the hero. Project each vertex and each leader origin with the **same lens, shift, crop and camera pose** used to render that frame. Hide strokes behind nearer roofs and walls using a depth test, IDs or approved masks. A screen rectangle drifting over the house fails review.
5. Separate measuring from labeling. Draw one boundary by distance, set dimensions parallel to their edges or beside clear extensions, then resolve the area. Keep numeric runs independent from Arabic shaping. Recalculate values from verified units. Never present the built area as the plot area. First verify every anchor on the overhead pose, then route leaders into non-overlapping text zones. Keep the endpoints still while reading. Remove all leaders before descent.
6. For the return, change ambient light, surface response and sky before a fixture lights. Apply restrained warm spill to nearby materials. Preserve the facade silhouette and window divisions. Replay muted. Place a soft air movement on the change of altitude, a light contact on the measurement lock or switch, and quiet location ambience only if appropriate. No music.

## Reusable projection

[spatial.js](../studio/spatial.js) is an offline CommonJS and browser helper. Inputs are orthonormal camera axes in the site's world coordinates. Positive depth is forward. The horizontal span at unit depth equals sensor width divided by focal length for a horizontal-fit rectilinear camera. A positive vertical shift moves the principal point down by that fraction of the image height. Supply the final image size. Compute the next projection after any crop, resize, lens change or camera move. Hidden-surface testing and label collision handling remain the compositor's job.

```js
const {projector, trace} = require('./studio/spatial.js');
const project = projector({
  position: [0, 0, 60], forward: [0, 0, -1],
  right: [1, 0, 0], up: [0, 1, 0], span: 0.8
}, 1080, 1920);
// Illustrative rectangle only. Replace all coordinates with approved project data.
const path = [[-11,-10,0],[11,-10,0],[11,10,0],[-11,10,0],[-11,-10,0]].map(project);
if (path.every(q => q && q.inside)) {
  const stroke = trace(path, 0.65);
  // Stroke the returned points in the compositor and depth-test against the render.
}
```

The optical axis projects to (540, 960) in this example. The two front corners should be (292.5, 1185) and (787.5, 1185). Points behind the near plane return null. For a cropped edge, clip in camera space or hold the measurement until all required vertices are visible.

## Review with the viewer's question

- Mute and seek forward and backward through low, rising, high, and descending poses. Confirm the same site, roof, material, pool and street relationship wherever applicable.
- Pause on the widest typography, the first closed outline, every settled number and the final label. Check contrast, Arabic joins, overlap, numeric direction, actual unit and safe zones at phone size.
- Audit the visible boundaries against their source and check occlusion during the transition. No unverified travel times, invented survey precision or implied project approvals.
- Record one time-specific repair and the new render evidence in the [review record](../templates/review.md).
