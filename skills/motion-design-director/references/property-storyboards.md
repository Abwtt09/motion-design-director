# Property-specific storyboards

These are adaptable narrative structures, not rigid templates. Time motion to visible evidence, real actions or supplied speech. Use only non-musical effects or silence around any approved speech. Full property tours can run 50–60s when appropriate. Shorter educational clips or brand introductions may need far fewer beats. Use only scenes justified by the brief. For each shot specify the dominant visual, exact on-screen words, camera motion, secondary accents, transition, SFX, and fact/asset source.

## 1. Land / plot
1. Hook: open directly on an aerial geography or original hero visualization that communicates what makes this specific plot attractive. Show a verified position or clearly conceptual diagram. Use an immediate visual reveal instead of a static introductory logo slide.
2. Establish location and actual land: camera from recognizable regional context to site; reveal pin or verified boundary. Show the property area and classification as large short type, integrated into the shot. A map pin is not proof of cadastral boundary.
3. Develop the opportunity visually: if permitted and accurate, animate a conceptual massing model emerging from the site; show relevant possible uses separately or as a short transformation (residential, shops, mixed-use, or subdivision). Add a legible conceptual/approval qualification. Do not invent a specific development entitlement.
4. Nearby landmarks: display a genuine map with verified routed times if available. Choose nearby services from the current brief and local geography. Consider places of worship, education, transit, shopping, coast, health and fuel when relevant. Group logically to avoid 10 separate slides; let the route and label establish the relationship. Use actual names, generic labels only if brief requests them, and a clear estimate qualifier. If a point/time is unverified, omit or ask, never make it up.
5. Value: emphasize asking price and price per sqm if calculable. Show the verified local currency and state negotiability only if provided. Build a clean hero graphic with one focal number, not a grocery-list table.
6. CTA: use only the active client's native mark and verified destinations with explicit channel labels as applicable.

## 2. Completed property / villa / retreat

For a continuous exterior move, use the [villa flyover study](villa-flight.md). Match the same site from facade to plan, measure the surveyed lot, label verified features and return to the same architecture at dusk when the brief calls for it.

1. Human benefit hook on the strongest authentic exterior or interior footage. Choose match cut or motivated crop between footage.
2. Location and land/property scale in legible type; use actual map if appropriate, not a decorative generic pin.
3. Tour: scene order follows the user's actual assets and verified rooms (entrance → living/majlis → bedrooms/amenities → outdoor space). Integrate concise Arabic annotations into composition. Do not duplicate stock footage to pretend a missing space exists. Prioritize finished property photos/footage over illustrative imagery.
4. Synthesize standout details with iconographic or object-led moments, only where they add context (private bathrooms, furnishings, outdoor areas). Avoid tiny generic icons plus full sentences.
5. Price and action: show proven value and contact.

## 3. Investment / rental property
1. Hook: strongest truthful investment benefit, such as current rent when verified. Show real building as visual evidence; distinguish gross from net.
2. Location and physical asset: building/land details. Animate a meaningful architectural split if multiple units/structures exist; use photos separately when no reliable model exists.
3. Revenue: monthly rent → annual gross rent (monthly × 12) → gross yield (annual gross rent ÷ asking price × 100). Make the transformation visible with exact final numbers and labels. Do not add expected growth, guarantee, cost savings, net yield or future occupancy without evidence. Explicitly distinguish currently leased from estimated rent.
4. Price/currency and action. Avoid unsupported superlatives or promises.

## 4. Educational series / كيف تختار العقار المناسب؟
- Open with one question/problem; identify the episode unobtrusively when requested.
- Explain one practical decision through a visually modeled example, not slides of full sentences. For example, create an original schematic site showing frontage, nearby access and facilities, while identifying the geometry as illustrative.
- Animate comparison (A vs B), path, plot frontage, or transformation; label the exact difference. End with the actionable takeaway and a short brand moment or approved action.
- Do not turn hypothetical examples into claims about actual listings or guarantee financial outcomes. Keep promotional tone subtle and voiceover conversational.

## 5. Brand film
- Begin with a distinct visual problem/aspiration; use a scene staged as an original realistic miniature, a plot, architecture, or real local footage.
- Progress from finding a location to selecting a suitable property or opportunity. Use the active brand’s logo and visual geometry as an organizing motif, not a constant full-screen badge.
- Make every scene feel like one cohesive film: maintain materials/lighting, but vary framing and depth. Close with brand and invitation, not a long generic service list.

## Beat-sheet example (not a factual listing)
| Beat | VO intent | Visual and typography | Motion / sound | Evidence |
|---|---|---|---|---|
| Opening | "What makes a plot a better investment?" | Original 3D plot model in a brand-appropriate stage; one short question | Boundary emerges under key light; gentle push, restrained hit | Explain as schematic |
| Comparison | "A main-road frontage and services..." | Two miniature plots with a labeled road and service nodes | Camera passes to top view; highlight one frontage, route reveal | Generic example, no travel time |
| Conclusion | "Choose location before area." | Hero plot plus one short takeaway | Match reveal, settle; hold for reading | Educational takeaway |
| End | brand/contact | Native logo and contact | Brief clean reveal, hold | Verify contact from brief |


## Spatial and financial controls

Verify type, title or listing source, location, classification, area, asking price, currency, occupancy and material restrictions. Compute asking price per m² as asking price ÷ verified area with a positive denominator. For gross yield require positive price and support for the rent period. Round for display only. Never invent approvals, rental guarantees or entitlements.

Use real licensed maps when supplied or required. Retain attribution and scale context. Distinguish an approximate pin from a surveyed polygon and straight-line distance from routed driving time. Check the route, direction, destination, estimate date and conditions. Do not imply cadastral precision from a screenshot. If a required map is unavailable, log the missing source and block factual map delivery.

- **Map camera:** from region → neighborhood → parcel, with purposeful scale/center/orientation and explicit origin. Ease to rest before revealing labels. Use a stable orientation/clear north context if rotated. Keep routes tied to geocoordinates and camera transforms. Reveal paths via stroke length, then marker and time; do not move text independently of geography.
- **Architectural reveal:** show land/polygon first, then reveal pre-built massing or floor volumes vertically from the plane, with consistent shadows/edges, one dominant view. Label as تصور معماري توضيحي / subject to required approvals when conceptual. Avoid inventing approved floor counts or promises. For plot subdivision, use clean segment geometry based on a hypothetical diagram and avoid implying survey-accurate boundaries.
- **Object interaction:** match a number/keyword to a physical action or data graphic; e.g., plot boundary becomes the edge of a model base, map highlight becomes a masked hero crop, annual rental value appears as the monthly number ×12. Avoid ornamental movement.
- For map route draw, use an actual path and normalized path length (`stroke-dasharray: 1; stroke-dashoffset: 1-p; pathLength: 1`) or equivalent renderer. Source the map and legal attribution, and preserve coordinates through camera moves.
- Suggested editable components include `ParcelOutline`, `RouteReveal`, `LandmarkLabel`, `PropertyPhotoStage`, `ConceptMassing` and `InvestmentMetrics`. Preserve existing project naming conventions and ensure coordinates stay attached to the camera.
- At review, verify the final animated values, units, gross/net distinction, actual building and site, conceptual captions, map pins, measured outlines, route estimates, attribution, and all requested channel labels. Reject a convincing image that contradicts a verified fact.
