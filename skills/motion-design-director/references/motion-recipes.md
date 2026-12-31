# Motion recipes by visual task

Pick the action that explains the claim. Adapt its scale, duration and restraint to the subject. The ranges below cover movement only. Reserve a separate readable hold. A single clear change in a locked shot often carries a whole sentence.

## Timing controls

- Use integer timeline frames. For start frame `a` and settle frame `b>a`, evaluate `u = clamp((frame-a)/(b-a),0,1)`. Show the final state from frame `b` onward. For a one-frame change, cut directly. Recompute from source on seek.
- Use **settle** = cubic Bézier `(0.16,1,0.3,1)` for an action driven by a previous impulse, **glide** = `(0.65,0,0.35,1)` for travel between rests, **linear** for steady traversal. Apply each curve once. Scale travel with the layout, keep edges and numbers sharp during reading.
- Pick an observable event for each sound. Align its audible transient, accounting for lead-in, to the event frame. Every cue below is optional. Use clean nonmusical effects or silence. Never sequence cues into a rhythm.
- Store asset IDs, anchor coordinates, start/contact/settle frames, ease, secondary delay, cue offset and text separately. See [camera and cuts](camera-transitions.md) when changing viewpoint.

## 1. Arabic headline revealed by a physical edge

**Use** a photographed doorway, product seam or diagram edge to uncover a shaped line. Lock the camera or stabilize the anchor first. Start with the full line behind that edge, end on a fixed baseline.

**Build** the final RTL line in its loaded font. Isolate mixed-direction segments such as `<bdi dir="ltr">1,250</bdi> م²` inside an Arabic paragraph. Use a padded matte for the full line, including marks. Travel 0.35–0.6 em toward rest over 0.28–0.46 s with settle. Let a secondary line follow 0.08–0.14 s later only when it adds a qualifier.

**Vary** by holding the line still and retracting the matte from right to left. For dense Arabic use a vertical reveal across the whole line. Check joins, diacritics and units at the midpoint and hold. Avoid glyph-by-glyph delays and stretched text. Optional single dry slide at the edge.

## 2. Product latch with believable weight

**Use** real footage or an accurate rig to show cause and result. Start closed at a close three-quarter view. End with the latch released and the resulting opening visible in a wider shot.

**Build** around the measured hinge axis and hard stop. If the mechanism allows preload, compress for 0.06–0.12 s. Release over 0.16–0.32 s with settle. Let an attached soft tab trail the rigid part by 0.04–0.09 s. Keep labels rigid. Cut on the stop, with one material-specific click aligned to contact.

**Vary** a heavy lid by using glide over 0.45–0.85 s and a second hand supporting it. For a still photo, cut from authentic closed to open views if both exist. Never fabricate a mechanism or bounce a part through its stop.

## 3. Shared record across a UI change

**Use** one real record to connect a selected row to its detail view. Keep the crop fixed until the result is legible. Begin on the actual trigger and finish on the verified status.

**Build** the destination first. In a shared coordinate space, transform its background shell from the old bounds using the top-left pivot, offset `old.xy - new.xy` and scale `old.size / new.size`. Animate to identity over 0.20–0.38 s with settle. Translate the label separately at native scale. Acknowledge input immediately where the real UI does, then reveal outcome only at actual completion. Optional dry input click.

**Vary** by keeping the row stationary and opening an adjacent panel. If an edit compresses a long wait, disclose the time cut. Avoid inaccurate latency, double pointers, distorted text and client data leaks.

## 4. From map anchor to frontage

**Use** a verified corner to show which streets meet. Begin with both street approaches in context. End with the source boundary and street labels legible together.

**Build** a 0.7–1.4 s glide into the corner with bearing held. Project the same coordinate through the map camera every frame. Once settled, draw each supported frontage outward from the corner over 0.35–0.75 s. Drive path trim by cumulative length at constant screen speed. Let the shorter edge finish first. Hold labels in screen space with projected leaders. Keep attribution visible.

**Vary** by tracing an actual route from a verified pin when boundary geometry is missing. Never infer frontages from a pin. Omit invented dimensions, access rights and times. A single pencil drag may follow the reveal, with silence at the labels.

## 5. Architectural cutaway with a fixed footprint

**Use** a verified plan or approved model to explain a vertical relationship. Start with a footprint and orientation marker. End with the relevant floor visible against the same core. Mark any illustrative concept throughout, including approval caveats.

**Build** the model in shared units with floor pivots on a common origin. Glide a real camera toward a shallow elevated view over 0.8–1.5 s, then lock. Lift the roof or upper assembly vertically over 0.55–1.0 s with glide. Leave the structure below fixed. Recompute occlusion and shadows as the gap opens. Place screen-space labels only after the gap clears. Optional low, short friction texture during the move.

**Vary** with a moving section plane through genuine geometry or a flat room highlight on the original drawing. Avoid invented hidden rooms, implied permits, squashed floor heights, detached shadows and perspective warps on photos.

## 6. Show a calculation without fake intermediate values

**Use** two verified source values or a documented formula. Start with the original units and period. End with the result, units and qualification in one view. Keep the camera still.

**Build** a fixed layout using the widest formatted value. For monthly rent → annual gross at unchanged occupancy, keep the source amount visible. Reveal the ×12 factor over 0.18–0.32 s with settle, then uncover the computed total over 0.28–0.50 s. Calculate before display rounding. Keep assumptions next to the result, including whether rent is current or estimated. Give the viewer time to check it.

**Vary** with a shared zero-baseline bar comparison of like periods. Reveal final values directly. Never run through fictitious figures or animate a tick for every digit. Prefer silence.

## 7. A flexible object comes to rest

**Use** a lightweight tag or cable attached to a moving hero. Begin with a quiet attachment, follow the main object's acceleration, end with the secondary element at its natural rest. Lock the frame for the stop.

**Build** from the attachment point. During travel, lag the tip by a few frames according to projected displacement. At the stop, start a damped return using the current offset and velocity. For a simple zero-velocity release, try displacement `x(t)=x0*(1+k*t)*exp(-k*t)`, where `t` is elapsed seconds and `k=6/T` for a roughly 2% residual at `T=0.25–0.55 s`. Settle the small remainder smoothly before the hold. Optional cloth rustle on flex.

**Vary** with a single small overshoot on a springy attachment when the material justifies it. Constrain length, avoid intersecting the hero and remove secondary movement if it steals attention. Never apply this to factual text or rigid architecture.
