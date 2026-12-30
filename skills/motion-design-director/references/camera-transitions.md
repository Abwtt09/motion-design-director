# Camera direction and motivated transitions

Start with the relationship the viewer needs to see. Sketch the first and last frames with the hero, horizon, eye position, light direction and transition anchor. If a locked composition already reveals the change, let the subject move alone.

## Choose the space

| Evidence and shot | Construction | Limit |
|---|---|---|
| Plan, data, screen or one photograph | Crop, mask or track within its plane. Retain a full-resolution master. | A push into an image changes framing only. Never reveal an unseen face by distorting pixels. |
| Layered illustration or clean foreground and background plates | Place cutouts on separate depths, overscan the background, animate one shared camera. | Test maximum displacement at both extremes. Stop before a missing edge or unknown surface becomes visible. |
| Changing viewpoint, reflected detail, exposed sides or occlusion across depth | Use actual footage or verified 3D geometry, a consistent world scale and a camera with near/far clipping set for the scene. | When the required view is unavailable, cut to another verified angle or use a labeled diagram. Never represent extrapolated geometry as footage. |

## Choose one main move

Travel times are starting points. Match the subject's physical scale and existing footage. Ease between rests, preserve velocity on through-moves, and pause for the visual evidence.

| Purpose | Camera and staging | Watch for |
|---|---|---|
| Show a construction detail in context | Dolly out from the joint toward the full assembly over 0.8–1.8 s at fixed field of view. Reverse for a discovery. | A change of camera position changes perspective. Verify near edges, scale and clearances along the entire path. |
| Separate overlapping forms | Truck laterally past the nearer silhouette for 0.5–1.3 s while keeping the subject in the same third. | For a parallel translating pinhole camera, screen shift is approximately `-f_px × travel / depth`. Inspect near edges first. |
| Follow a person, vehicle or object | Track beside the actual action. Give the subject lead room, allow it to enter or exit the framing, and let a change of pace motivate the cut. | Avoid locking every tiny tracking wobble to the center. Preserve ground contact, horizon and direction. |
| Explain front and side | Orbit about a real 3D target over a modest test arc, e.g. 12–30° in 1–2 s. Match start and end silhouettes before setting tangents. | Keep the radius stable for a constant-distance orbit. Avoid gratuitous spins, newly exposed blank backs and light sources attached to the camera. |
| Reveal the plan or surroundings | Crane above a parapet, then tilt toward a known reference. Show orientation before labels. For a technical plan, match cut to the orthographic drawing. | Keep the vertical axis and a known corner consistent. Never measure from a perspective image. |
| Lead the eye through an opening | Dolly through a verified gap with clearance for the near plane, or hide a cut behind an opaque edge. | Check for lens clipping, implausible scale jumps, missing ceilings or mirrored interiors. |
| Shift attention between subjects | Lock composition, set two focus targets at real depths, pull focus over 0.25–0.65 s and hold on the second. | Enlarge depth of field if both objects need comparison. Keep titles and required disclosures sharp. |

## Lens, light and finish

- Pick viewpoint for the desired relative size of near and far objects, then field of view for framing. Record the aspect ratio and whether FOV is horizontal or vertical. If matching a plate, solve horizon, vanishing points and camera height before adjusting blur or surface detail.
- Keep a key direction, softness, exposure and white balance for continuous space. Verify the contact patch under each support and the occlusion at overlaps. Re-evaluate shadows, reflections and highlights as the subject moves. A passing reflection should follow surface curvature and the actual light source.
- Use an orthographic view for measured comparisons. For a realistic reveal, maintain a plausible sense of gravity, scale and inertia. For a camera near a vertical look-down, define a stable heading using the plan's north vector or a keyed rig to prevent roll flips.
- Preview fast moves without blur first. Add directional motion blur only where speed warrants it. Reduce shutter or travel when contours double, small text smears or the delivery frame rate causes stutter. Check tone and contrast on the encoded target.

## Choose a transition by what survives the cut

| Connection | Execute | Reject when |
|---|---|---|
| Contrast or new evidence | Hard cut on a completed action or at a deliberate rest. Place the next subject near the viewer's last gaze unless a deliberate jump reveals scale. | The original action becomes ambiguous or a fact leaves before it can be read. |
| Shape, graphic, type or material | Match a straight architectural edge to a diagram, or a product surface to a close texture. Align anchor and tangent. A complete Arabic word can become a matte for the next image. | The transition alters a logo, letter joins, surveyed geometry or a product claim. |
| Continuous gesture or directional movement | Cut once between corresponding action frames, carrying the same motion vector. Match position and travel per frame on either side. | A hand repeats contact, the camera reverses or gaze crosses the action axis without a neutral establishing view. |
| Occlusion or mask reveal | Track a real foreground edge. Hide the cut under full coverage, or use an animated matte with the second plate visible behind the edge as it passes. | Transparent edges, bright seams or unmatched blur expose a jump. |
| Nested scale or geographic travel | Keep a common anchor at the same normalized screen point and match the rate of scale change. Exchange resolution at a known overlap. Settle before reading. | Tile labels change sides, attribution disappears, north flips or a pin drifts off the parcel. |
| Related shape or state | Match winding and corresponding corners, interpolate a neutral silhouette, then resolve to the next state. Use a mask when topology changes. | A middle frame self-intersects, invents a measured shape or implies a false product capability. |
| Change of light or setting | Let a real moving shadow, reflection or light source motivate a handoff to a similar luminance and direction. Retain highlight detail. | A flash hides missing evidence, hurts readability or introduces flicker. |
| One continuous shot | Use a hero action to hand focus to the next subject. Move only once the next anchor can be found. Rehearse the whole route with simple proxy geometry. | The move needs impossible camera travel or leaves the viewer waiting for the next idea. |
| Anticipation or aftermath | For a J-cut, introduce the next clean environmental detail before its picture. For an L-cut, let the previous action decay under the next view. Try 0.1–0.4 s of overlap, then listen. | Sound misrepresents location or timing, conceals a cut in evidence or masks speech. Use only nonmusical effects or silence. |

## Repeatable continuity check

1. For the first incoming frame `c`, review frames `c-2, c-1, c, c+1` where available. For an overlap inspect entry, midpoint, exit and the stable frame after it. Overlay adjacent frames at half opacity for diagnosis only.
2. Mark an anchor in normalized output coordinates `(x/width,y/height)`. For continuous travel compare `p[c-1]-p[c-2]`, `p[c]-p[c-1]` and `p[c+1]-p[c]`. Fix unexpected jumps, repeated frames and reversed vectors. For scale travel compare successive width ratios of the same feature. A deliberate cut to a new scale can keep gaze while changing size.
3. For a route or parcel, compare at least two known corners against the source projection at start, fastest travel and rest. Check a third non-collinear point when testing orientation. Reapply the entire transform chain to outlines, leaders and markers once. Inspect the native attribution separately.
4. Revisit the same frame by forward play, backward seek and direct seek. Verify camera, focus, masks, text and shadows agree. Check the fastest movement, readable hold and last frame at actual output size and phone size.
5. Watch muted at normal speed. Identify the subject, change and proof before adding sound. Audition any proposed physical cue against the visible event. If a transition draws more attention than the proof, compare against a straight cut and keep the clearer version.
