# Motion Design Director

[**Download the skill ZIP · تحميل المهارة الجاهزة للتجربة**](dist/motion-design-director.zip)

Plan, edit and review original videos from the brief through a verified export. The skill works across editing, motion graphics and code-based workflows. Arabic and mixed-direction typography are supported.

[الدليل العربي](#دليل-الاستخدام) · [Skill](skills/motion-design-director/SKILL.md) · [Sample briefs](examples/briefs.md) · [Production worksheet](skills/motion-design-director/templates/production.md)

## تجربة الموشن العربي

بعد فكّ الضغط افتح [editorial.html](skills/motion-design-director/studio/editorial.html) محليًا وغيّر طول ضلع المربّع. راقب كيف يتغيّر الشكل وتبقى المساحة ثابتة. المعاينة صامتة وتصدير الفيديو يدعم مؤثرات صوتية بدون موسيقى. يشرح [تحليل الريل](skills/motion-design-director/references/arabic-editorial.md) كيف تربط حركة الكلمة بالفعل، وكيف تقارن توقيت نسختين محليتين وتصدّر التجربة.

> استخدم $motion-design-director ومرجع TRQ. صمّم لقطة عربية تشرح الفكرة بالحركة. حدّد وش يتغيّر ووش يبقى ثابت، وخلّني أشوف النتيجة بوضوح على الجوال. راجعها بدون صوت قبل إضافة المؤثرات فقط.

## من واجهة الفيلا إلى المسقط العلوي

يشرح [تحليل حركة الكاميرا](skills/motion-design-director/references/villa-flight.md) كيف تبقى القياسات في موضعها أثناء صعود الكاميرا، وكيف تخفّ إضاءة الحي وتظهر تفاصيل البيت قبل العودة للواجهة عند الغروب. تحوّل [أداة الإسقاط](skills/motion-design-director/studio/spatial.js) إحداثيات المجسّم إلى نقاط على الشاشة.

> استخدم مرجع غيث للفيلا. ابدأ من الواجهة وارتفع إلى المسقط، وثبّت كل قياس على حدوده وكل تسمية على موقعها. اعتمد المخطط المرفق، واترك أي معلومة ناقصة. ارجع لنفس الواجهة وقت الغروب، واستخدم مؤثرات صوتية فقط.

## Music-free by design · مؤثرات بدون موسيقى

Use movement, deliberate holds and physical sound to tell the story. The planner offers **Silence, Contact, Click, Paper and Air pass** per scene. Adjust the gain and apply. Muting the preview leaves the saved edit intact. Choose Silence to remove a cue. Use speech only when supplied for the edit or requested.

في مخطّط المشاهد افتح «تعديل المشهد والمؤثر الصوتي»، واختر المؤثر ومستواه واضغط «تطبيق التعديل». كتم المعاينة ما يحذف المؤثر من الملف. إذا تبي المشهد صامت اختر «صمت». نسخة التسليم تستبعد الموسيقى حتى لو كانت مدمجة في قالب أو مسار مكتوم.

- [Motion recipes](skills/motion-design-director/references/motion-recipes.md) and [camera and transitions](skills/motion-design-director/references/camera-transitions.md) cover Arabic typography, physical contact, UI, mapping, architecture and camera continuity.
- [PromptsMotion studies](skills/motion-design-director/references/promptsmotion.md) and [retention](skills/motion-design-director/references/retention.md) help compare two openings and test the proof muted.
- [ChatCut with Codex](skills/motion-design-director/references/chatcut.md) explains local project selection, credit checks, timeline assembly and offline handoff. The exporter creates an edit sheet and an optional effects stem. Native editing requires a connected local Desktop session.
- [Render checks](skills/motion-design-director/references/quality-gate.md) cover file measurements, complete listening, source integrity and the 100-point review.

## Start a project

For clients that accept skill ZIPs, import the download above directly. The full repository archive also includes development files.

Use the folder [skills/motion-design-director](skills/motion-design-director/) as the skill root in a compatible client. Keep its subfolders together. To build the ZIP yourself, use the optional packaging command below.

> Use $motion-design-director to plan a 12-second, 9:16 launch film for a desk lamp. The switch clicks at 4.2 s. We have two real clips and the approved product name. Show the storyboard and frame cues at 25 fps. Stop before rendering.

For a finished video, supply the working project or sources, the brand kit, voice track or script and required export. Rendering depends on the available editor or renderer, permissions and media. The skill does not install an editing suite or bundle stock media.

| Need | Resource |
|---|---|
| Decide which story to tell | [Project types](skills/motion-design-director/references/project-types.md) |
| Keep identity specific to one client | [Profile template](skills/motion-design-director/templates/brand.md) and [fictional example](skills/motion-design-director/brands/studio-parcel-nine.md) |
| Design the movement | [Timing recipes](skills/motion-design-director/references/motion-system.md) and [tracking, typography, state changes and 3D](skills/motion-design-director/references/techniques.md) |
| Direct a property film | [Storyboards and maps](skills/motion-design-director/references/property-storyboards.md) and [ten components](skills/motion-design-director/references/real-estate-components.md) |
| Select and mix free effects | [Six SFX sources, cue timing, license checks and handoff](skills/motion-design-director/references/sound.md) |
| Review the master | [Release checks](skills/motion-design-director/references/quality-gate.md) |

## Check or package

Run from the repository root with Python 3.10 or newer. These checks use the standard library.

```sh
python tools/check.py
python tools/check.py --package
```

The second command writes `dist/motion-design-director.zip`. The checks cover file references, metadata, expected resources, UTF-8, sample isolation and archive contents. Use the sample briefs for separate behavior checks. The optional contact-sheet helper needs Pillow, ffmpeg and ffprobe when inspecting existing footage. Motion and audio require real playback.

## دليل الاستخدام

حمّل ملف المهارة من الرابط أعلى الصفحة. إذا كانت منصتك تقبل استيراد المهارات بصيغة ZIP، ارفع الملف كما هو. للتجربة السريعة، افتح محادثة جديدة بعد الاستيراد وجرّب طلب إعلان العطر أدناه.

استدعِ المهارة باسم `$motion-design-director` وحدّد الهدف والجمهور والمنصة والمواد المتاحة والناتج المطلوب. إذا عندك تسجيل صوتي، أرفقه عشان ترتبط الحركة بتوقيت الكلام. لو طلبت خطة فقط، يتوقف العمل عند الخطة.

> جهّز ستوري بورد لإعلان عطر مدته ١٢ ثانية. عندي لقطة مقرّبة للغطاء ولقطة للعبوة كاملة. أبي لحظة الإغلاق تقود القطع بين اللقطتين، مع صوت الغطاء وبدون تعليق صوتي.

في [دليل الصوت](skills/motion-design-director/references/sound.md) ستة مصادر مجانية للنقرات والانتقالات والأصوات المحيطة وتفاصيل المنتجات. راجع ترخيص كل ملف قبل استخدامه في الإعلان أو تسليمه ضمن المشروع المفتوح.

لإضافة هوية، انسخ قالب العلامة داخل مشروعك الخاص، وحدّد اسم العلامة ومصدر كل لون وخط وشعار ووسيلة تواصل. لا تضع بيانات العملاء في المستودع العام. ملف الهوية المرفق مثال خيالي.

## Scope and rights

The example identity is fictional. Keep private project data, licensed assets and client profiles outside this distribution. External studies link to their creators. No reference footage, music, fonts, brand assets or redistribution rights are included. The project owner has not selected a distribution license.

## Local trial build

Use [the ZIP in this checkout](dist/motion-design-director.zip) for this local revision. Read [the bilingual offline workflow and v1 data contract](skills/motion-design-director/references/studio.md), [motion atlas](skills/motion-design-director/references/atlas.md) and [renderer scope](skills/motion-design-director/references/engines.md). The editable planner and its 200 schematic gallery entries are separate from production adapters. No binary assets or private brand profiles are bundled.

### أول تجربة من الملف المضغوط

فك الضغط وادخل مجلد motion-design-director الذي يحتوي ملف SKILL.md. افتح الطرفية هناك. تحتاج Python 3.10 أو أحدث ومتصفح حديث. استخدم مجلدًا جديدًا، وافتح index.html داخل «تجربة الفريق». اختَر المشهد الثاني ثم B، اكتب ملاحظتك، اقفل التصميم وصدّر الخطة. افتح الصفحة من جديد واستورد JSON. عند الإطار 102 يظهر الطلب نفسه في مكتب الموظف. استخدم زر المعرض للمقارنة بين الحركة والبديل الهادئ.

```sh
python scripts/director.py new "../تجربة الفريق"
python scripts/director.py validate "../تجربة الفريق/plan.json"
python scripts/director.py new "../object" --demo product
```

بعد تنزيل القرار باسم B.json داخل مجلد التجربة، استخدم الأوامر التالية للرندر الاختياري. تحتاج Node وPlaywright ومتصفح Chromium متاحًا محليًا وFFmpeg لتصدير MP4. راجع دليل التشغيل للخطوط وإعداد المسارات. لا يحتاج التخطيط إلى تثبيت محرك رندر.

```sh
python scripts/director.py new "../chosen" --from-plan "../تجربة الفريق/B.json"
python scripts/render.py "../chosen/plan.json" "../B.png" --frame 102
python scripts/render.py "../chosen/plan.json" "../ui.mp4"
python scripts/render.py "../object/plan.json" "../geometry.mp4"
python scripts/adapters.py "../chosen/plan.json" "../engine-projects"
```

### Local effects and handoff

From the skill folder, run with new output directories. The first command creates the built-in product study, the next replaces its impact with a quieter click. The handoff uses only Python 3.10+ and local files. The optional movie example needs Node, @napi-rs/canvas, FFmpeg and appropriate local fonts. The audit needs FFmpeg and ffprobe. The default renderer still uses Playwright and Chromium.

```sh
python scripts/director.py new "../latch" --demo product
python scripts/director.py edit "../latch/plan.json" "../r2" --beat b-01 --sfx click --gain -14
python scripts/chatcut_handoff.py "../r2/plan.json" "../edit-sheet"
python scripts/render.py "../r2/plan.json" "../latch-r2.mp4" --canvas-backend node
python scripts/render_audit.py "../latch-r2.mp4" --size 1080x1920 --fps 30 --frames 240 --audio active
```

The auditor measures streams, timing, loudness and true peak. To verify music-free content, review all source tracks and listen to the complete export. No installation, hosted service or billing action is performed by these commands.

### Maintainers

From the repository root run these standard-library checks. The smoke test packages twice, compares SHA-256 and payloads, then unpacks under an Arabic name with spaces and tests Python calls without site packages. Use a fresh external directory with --out to retain the unpacked trial.

```sh
python tools/check.py
python tools/test_director.py
python tools/test_handoff.py
python tools/test_effects.py
python tools/check.py --package
python tools/smoke_zip.py
```

Optional browser regression commands from this repository require local Node and Playwright plus installed Chrome or Chromium. Use CHROME and CHROME_PATH for a custom Chrome executable. The media check needs ffprobe and FFmpeg. Run the final two commands after generating the two corresponding videos. Engine cross-checks additionally need pngjs, an available browser shell and the project's existing licensed Remotion dependencies for --remotion or --movie.

```sh
python skills/motion-design-director/scripts/director.py new build/demo
python skills/motion-design-director/scripts/director.py new build/product --demo product
node tools/planner-test.cjs build/demo build/qa build/product
node tools/rtl-test.cjs build/demo build/qa/rtl
node tools/atlas-test.cjs build/demo
python skills/motion-design-director/scripts/render.py build/qa/B.json build/ui.mp4
python skills/motion-design-director/scripts/render.py build/product/plan.json build/geometry.mp4
python tools/verify_media.py build/ui.mp4 build/geometry.mp4
node tools/playback.cjs build/review build/ui.mp4 build/geometry.mp4
```

Keep private inputs outside the repository. The local demo is not an automatic editor for arbitrary footage. It provides validated plans, selectable proof compositions, deterministic rendering of supported layouts and a way to hand more complex scenes to the project renderer.

For event comparison generate adapters from the exported choice, then run the harness. Point MDD_HEADLESS_SHELL to the matching local browser when needed. If the bundled probe fails, MDD_BINS may point to an existing compatible binaries directory with the Remotion compositor and working FFmpeg and ffprobe. MDD_FFMPEG selects the encoder for the final mux. The harness invokes the HyperFrames canvas event in Chromium without requiring its CLI. Only a native HyperFrames run can certify that runtime.

```sh
python skills/motion-design-director/scripts/adapters.py build/qa/B.json build/engines-ui
node tools/engine-test.cjs build/engines-ui build/engine-proof --movie
python skills/motion-design-director/scripts/adapters.py build/product/plan.json build/engines-product
node tools/engine-test.cjs build/engines-product build/product-proof --remotion
```
