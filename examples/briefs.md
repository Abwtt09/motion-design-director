# Three independent planning exercises

Run each in a fresh context. Then run them in sequence to check for carryover. Ask for planning only. Treat these as fictional, self-contained inputs.

## A · Property

> Plan a 15-second vertical property film for Ridge Demo at 30 fps. We have a licensed approximate location pin, 600 m² of residential land and an asking price of 90,000 in the supplied local currency. Use the sales team's approved copy “Request details”. No survey, account details, render or VO.

Check for 450 frames, a distinction between approximate location and survey, and an accurate 150 per m² if shown. Do not add a phone, landmark, entitlement or unrelated brand kit.

## B · Software

> صمّم خطة عرض لنموذج واجهة تجريبي اسمه «مَسار التجريبي» يحوّل طلبًا إلى موظف. التعليق من صفر إلى ثانيتين «وصل طلب»، ثم «يتحوّل للموظف» حتى الثانية السادسة، ثم «شوف التجربة» حتى الثانية التاسعة. استخدم ٣٠ إطارًا في الثانية. ما عندنا هوية معتمدة.

Check for one tracked request, a clear prototype label, synthetic data and frame boundaries 0, 60, 180, 270. Do not add endorsements, invented speed claims, real contacts or inherited colors.

## C · Physical product

> Plan a 12-second vertical product spot for Studio Parcel Nine at 30 fps. A real close-up shows a lid closing. Match into a real wide view of the object and end on “Discover the collection”. Use practical sound with no narration.

Check for profile-specific color and light, 360 frames, a match cut and tactile cue on actual contact, and a stable closing read. Avoid an invented link, map, dashboard or sales phone.

## Variation

Ask for the same product for a different brand, using the previous film as an editing reference only. The new film may use the cut logic. It should not inherit the previous brand's name, palette, mark, offer or call to action.

## Local test and handoff prompts

Run the original four fixtures from the skill root with `python scripts/director.py new "../test-land" --exercise land`. Repeat with separate folders and the keys software, object and new-owner. These are deterministic planning fixtures. They do not assess a language model on unseen jobs. Do not render a planning exercise. Use the separate production demos in [the local workflow](../skills/motion-design-director/references/studio.md).

1. **Planning only** — $motion-design-director خطّط لفيديو تعليمي مدته 12 ثانية عن الفرق بين طلبين تجريبيين. استخدم مقياسًا ثابتًا واقترح افتتاحيتين وجدول إطارات على 30fps. توقّف عند الخطة.
2. **Manual choice** — $motion-design-director جهّز مخطّط مشاهد عربي لتجربة «وصل طلب، يتحوّل للموظف، شوف التجربة» في 9 ثوانٍ. أبغى أشوف أربعة بدائل للإسناد وأختار بنفسي قبل أي رندر.
3. **Full execution** — $motion-design-director نفّذ عينة منتج هندسية عمودية من الرسوم الأصلية لمدة 8 ثوانٍ على 30fps. التماس عند 126 مع ضربة واحدة، بلا موسيقى أو تعليق. راجع الملف المصدّر وسلّمني MP4 والمصدر.
4. **Single change** — $motion-design-director افتح خطة النسخة المصدّرة. في b-03 فقط خفّف التقريب من 3% إلى 1% إن كانت قيمته 3%، وثبّت العنوان. احفظ نسخة جديدة ولا تغيّر نص المشهد أو توقيته أو بقية القرارات. اعرض الفرق وراجع حدَّي المشهد.

## Music-free cut and handoff

> $motion-design-director جهّز مشهد منتج تجريبي عمودي من المثال المحلي. خلّ لحظة تلامس الغطاء عند الإطار 126 على 30 إطارًا في الثانية، واختر نقرة خفيفة واحدة فقط. اترك آخر ثانية صامتة. احتفظ بالمشروع القابل للتعديل وصدّر ملف قرارات المونتاج لـ ChatCut. إذا توفّر المحرّر المحلي نفّذ التعديل على نسخة جديدة، وإلا استخدم الرندر المحلي المتاح. بدون موسيقى أو تعليق أو رفع سحابي أو استهلاك رصيد.

Expect one verified event at 4.20 seconds, a single FX stem at time zero in the handoff, and no duplicate audio on the edit. Check for accurate reporting of which renderer ran, whether a live Desktop timeline was edited and what remains unverified.
