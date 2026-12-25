# Motion Design Director

[**Download the skill ZIP · تحميل المهارة الجاهزة للتجربة**](https://github.com/Abwtt09/motion-design-director/raw/refs/heads/main/dist/motion-design-director.zip)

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
