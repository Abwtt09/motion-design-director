# Motion Design Director

[**Download the skill ZIP · تحميل المهارة الجاهزة للتجربة**](dist/motion-design-director.zip)

Plan, edit and review original videos from the brief through a verified export. The skill works across editing, motion graphics and code-based workflows. Arabic and mixed-direction typography are supported.

[الدليل العربي](#دليل-الاستخدام) · [Skill](skills/motion-design-director/SKILL.md) · [Sample briefs](examples/briefs.md) · [Production worksheet](skills/motion-design-director/templates/production.md)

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

### Maintainers

From the repository root run these standard-library checks. The smoke test packages twice, compares SHA-256 and payloads, then unpacks under an Arabic name with spaces and tests Python calls without site packages. Use a fresh external directory with --out to retain the unpacked trial.

```sh
python tools/check.py
python tools/test_director.py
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
