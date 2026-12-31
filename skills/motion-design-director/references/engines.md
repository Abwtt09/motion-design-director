# Local rendering paths

Respect an existing project’s engine, lockfile, media clocks and license. Check local versions and command help before choosing flags. For a new web composition try HyperFrames if installed. Use [ChatCut Desktop](chatcut.md) for editable editorial assembly when connected. Keep the master and reusable sources on the editing machine. Keep a requested engine explicit in the report, including any tests blocked by missing dependencies. Planning and project generation use Python 3.10+ alone.

| Path | What it can do | Limit and handoff |
|---|---|---|
| Browser | Review choices, RTL type and canvas poses offline. Seek directly by absolute frame. | A planner preview is not an encoded master. Use the project renderer for the export and inspect it. |
| HyperFrames | Local HTML, CSS, canvas and optional WAV. The runtime supplies absolute seconds through its canvas event. | Requires a compatible HyperFrames CLI, its browser and FFmpeg. If the event is absent in this version, stop and check its adapter docs. A static first frame does not prove playback. |
| Remotion | One named Sequence per beat, a frame-driven canvas and an optional full-timeline audio layer. | Requires a licensed local Remotion 4 setup with matching versions, React, React DOM and its browser. Edit the generated canvas content in the plan and drawing source. Studio treats a shot as one canvas. |
| NLE / compositor | Keep production footage, source in/out, captions, color and mix editable. Import generated passes at the project rate. | Relink local originals and compare the event frame and handles. Preserve a locked shot in its native project. |
| 3D | Render new views, occlusion, lighting and contact from the actual model in its licensed application. | Without geometry use an honestly labeled diagram or an existing camera angle. A canvas product study is an orthographic illustration. |

## Select a handoff per shot

For keyed mattes and editable titles, retain After Effects or Fusion layers. For timecoded dialogue and color, preserve source handles and the native Premiere, Resolve or ChatCut timeline. For a measured orbit use a Blender scene or a Three.js camera with verified geometry. In GSAP drive a paused timeline from the exact local frame. For HTML, SVG, CSS and Canvas use local fonts, explicit transforms and seekable progress. Bake stochastic WebGL simulations with fixed seeds where an exact seek is needed. FFmpeg can inspect, trim, transcode and mux verified renders. Never discard the only editable source.

Lock a shared FPS, frame origin and color space before exchange. Test one transition, one Arabic label and one action sound across engines before full export. Compare the landmark position, first/last visible frames, transparency edges, drift, speech alignment and cue gain. Assign audio to one owner and avoid adding the same effect twice. Use [technical checks](quality-gate.md) on the assembled master.

## Generate from the saved decision

Run from the unpacked skill directory. Use new destinations outside it. Paths may include spaces and Arabic. For a revised project pass the exported JSON directly. No browser, install, credentials or existing executable project files are needed to generate these two sources.

```sh
python scripts/director.py new "../عرض تجريبي" --demo ui
python scripts/adapters.py "../عرض تجريبي/plan.json" "../لقطات 01"
```

The [adapter generator](../scripts/adapters.py) accepts `--engine hyperframes` or `--engine remotion` for just one. It reads the validated plan once, takes the [drawing code](../studio/engine.js) from this installation and writes a local data snapshot to each project. After an edit, regenerate to another directory so the snapshots, composition timing and sound agree. It rejects planning exercises and selected linked footage. Combine those sources in the native editor. The generated UI and product plans use local vector paths, full Arabic words, the plan palette and the same time-addressable drawing functions. These adapters do not implement every gallery entry.

Resolve the selected system font on the render machine first. Inspect actual Arabic joins, diacritics, baselines and the LTR ticket. Waiting for font readiness cannot prove glyph coverage. Keep browser version, installed fonts and device scale fixed for comparison. For a product run, the [local proof mix](../scripts/foley.py) places the synthetic contact at its sample offset in one WAV. Keep that file aligned to frame zero. Silence creates no media layer.

## HyperFrames

The [HTML template](../studio/hyperframes.html) registers a listener for [the documented canvas lifecycle](https://hyperframes.heygen.com/concepts/frame-adapters). HyperFrames owns seek and media playback. The callback rounds absolute seconds times the rational rate to the nearest frame, with ties upward. The shared state clamps the end to the last visible frame. The first draw waits for document fonts and any local mix. Later calls draw synchronously. No GSAP dependency, CDN, timer, independent media seeking or animation loop is required.

From the generated `hyperframes` directory, check the installed [CLI](https://hyperframes.heygen.com/packages/cli) against the [project](https://github.com/heygen-com/hyperframes) and [determinism notes](https://hyperframes.heygen.com/concepts/determinism). Use locally resolved commands only. These candidate commands assume the nine-second UI case at 30 fps. Use the exact plan rate for other work.

```sh
hyperframes --version
hyperframes check --help
hyperframes snapshot --help
hyperframes preview --help
hyperframes render --help
hyperframes check
hyperframes snapshot --at 0,2,3.366667,3.4,6,8.966667
hyperframes render --fps 30 --output review.mp4
```

If the installed version supports a private local preview, run `hyperframes preview --foreground --no-open` for a scrub pass and stop it with Ctrl+C. Check its bind address before using private material. Avoid public services or sharing. Record missing-resource, layout, crop and contrast diagnostics. Correct the source, regenerate and repeat. Core code is [Apache-2.0](https://github.com/heygen-com/hyperframes/blob/main/LICENSE). Check additional tooling, assets and codecs separately.

## Remotion

The [JSX template](../studio/remotion.jsx) targets the Remotion 4 API with `useDelayRender` and `Html5Audio`. Use a matching local CLI and packages. Check the [license terms](https://www.remotion.dev/docs/license/pricing) for the actual team and use before rendering. The following commands assume a local CLI on PATH in the generated `remotion` folder, modules resolvable there, the folder’s own `public` directory for audio and a previously cached browser.

```sh
remotion help still
remotion help render
remotion still index.jsx Motion review.png --frame=102
remotion render index.jsx Motion review.mp4 --is-production=false
```

Use the test flag only on test renders. Check [render options](https://www.remotion.dev/docs/cli/render) for the installed version. A [Sequence](https://www.remotion.dev/docs/sequence) makes [the current frame](https://www.remotion.dev/docs/use-current-frame) local. Add its start once before drawing. For example, local 42 in a sequence starting at 60 is global 102. Derive [animated properties](https://www.remotion.dev/docs/animating-properties) from the saved frames. Progress and opacity stay in 0–1. Limit overshoot to a secondary accent, never the Arabic copy or a factual value. If adding a native [spring](https://www.remotion.dev/docs/spring), supply local elapsed frames and the composition fps. Match position and velocity at the handoff and explicitly settle before the reading hold. See Apple’s [springs](https://developer.apple.com/videos/play/wwdc2023/10158/) and [interface motion](https://developer.apple.com/videos/play/wwdc2018/803/) talks for continuity and momentum.

## Compare the outputs

Check the same selected option, canvas, rate and font. Inspect entry, the end of title motion, the ticket at 59/60, assignment at 101/102/103, result at 179/180 and hold at 268/269. Seek back to 102 after the ending. Check exact factual text and stable IDs, the same hero coordinates and a change within one frame end to end. In an identical browser require equal state on repeat seeks. For lossless cross-render stills, start with mean RGB error at most 0.2 levels and at most 0.2% of pixels differing by more than 24 in any channel. Inspect every factual difference regardless of the threshold. Use separate playback and sync checks for lossy video.

Record the versions, test frames, failures, corrections and any missing verification. Dispatching a canvas event in a browser tests the HTML callback only. Mark HyperFrames runtime, snapshot and MP4 unverified until each runs under that engine.
