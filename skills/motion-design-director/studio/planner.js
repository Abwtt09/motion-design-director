/* Standalone editor. The only executable inputs are its trusted local scripts.
   Imported project JSON always goes through validation and text-only DOM APIs. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = selector => document.querySelectorAll(selector);
  const clone = value => JSON.parse(JSON.stringify(value));
  const put = (id, value) => { $(id).textContent = value; };
  const icon = (el, name) => el.querySelector('use').setAttribute('href', '#' + name + 'Icon');
  const pressed = (id, value) => $(id).setAttribute('aria-pressed', value);
  const tip = (el, value) => {
    el.title = value;
    el.setAttribute('aria-label', value);
  };
  const node = (tag, cls = '', content = '') => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = content;
    return el;
  };
  const words = {
    planner: ['مخطّط المشاهد','Scene planner'], gallery: ['المعرض','Gallery'],
    undo: ['تراجع عن آخر تعديل','Undo last edit'], save: ['حفظ','Save'],
    import: ['استيراد','Import'], export: ['تصدير','Export'],
    importTip: ['استيراد خطة أو بدائل مشهد من JSON','Import a plan or scene options from JSON'],
    exportTip: ['تنزيل الخطة بصيغة JSON','Download plan as JSON'],
    dismiss: ['إغلاق','Dismiss'], received: ['تأكدت من التنزيل','I have the file'],
    script: ['المشاهد','Scenes'], keyword: ['كلمة التركيز','Focus word'],
    seekStress: ['اعرض إطار التأكيد','Go to the stress frame'], proof: ['الدليل البصري','Visual proof'],
    locks: ['قفل القرار','Lock decisions'], visual: ['التصميم','Visual'], copy: ['النص','Copy'], time: ['التوقيت','Timing'],
    fineTune: ['تعديل المشهد والمؤثر الصوتي','Edit scene and sound effect'],
    sfx: ['المؤثر الصوتي','Sound effect'], gain: ['المستوى (dB)','Gain (dB)'],
    silent: ['صمت','Silence'], thud: ['تلامس','Contact'], click: ['نقرة','Click'],
    paper: ['ورق','Paper'], air: ['مرور هواء','Air pass'], multi: ['عدة مؤثرات','Layered FX'],
    line: ['جملة السكربت','Script line'], frames: ['المدة بالإطارات','Frames'], zoom: ['التقريب %','Zoom %'],
    apply: ['تطبيق التعديل','Apply edits'], shot: ['المشهد','Scene'], sequence: ['التسلسل','Sequence'],
    guides: ['الأمان','Guides'], safe: ['حدود إرشادية تقريبية للمراجعة','Approximate safe area for review'],
    seek: ['الانتقال إلى إطار','Seek frame'], replay: ['إعادة من البداية','Replay from start'],
    back: ['الإطار السابق (←)','Previous frame (←)'], next: ['الإطار التالي (→)','Next frame (→)'],
    speed: ['سرعة المعاينة','Playback rate'], sound: ['كتم مؤثر المعاينة','Mute preview sound'],
    play: ['تشغيل (مسافة)','Play (Space)'], pause: ['إيقاف مؤقت (مسافة)','Pause (Space)'],
    directions: ['البدائل البصرية','Visual options'], notes: ['ملاحظات المخرج','Director notes'],
    request: ['طلب بدائل','Request options'], requestTip: ['تنزيل طلب لتعديل هذا المشهد فقط','Download a request for this scene only'],
    exchange: ['كيف أطلب بدائل من Codex؟','How do I request options from Codex?'],
    how: [
      'دوّن ملاحظتك ثم نزّل «طلب بدائل». أعطِ الملف إلى Codex واطلب منه إرجاع كائن response وحده مع تعديل options والإبقاء على البديل المختار وأي قفل. استورد النتيجة هنا قبل أي تعديل آخر. الصفحة لا ترسل بياناتك.',
      'Write a note and download the request. Give it to Codex. Ask for the response object alone with revised options, preserving the selected ID and locks. Import that JSON before any further edits. This page sends no data.'
    ],
    keys: ['مسافة للتشغيل والإيقاف · ← → للتنقّل بإطار · اضغط الكلمة للانتقال إلى لحظتها','Space to play or pause · ← → to step · Select the focus word to seek'],
    authored: ['توقيت من تصميم المخرج','Authored timing'],
    recorded: ['مرتبط بتسجيل','Linked to recording'],
    estimated: ['توقيت تقديري دون قياس صوتي','Estimated timing, no audio measurement'],
    conflicts: ['راجع','Review'], noConflicts: ['دون تعارضات','No conflicts'],
    selected: ['قرارات مختارة','decisions selected'], unsaved: ['تعديلات غير محفوظة','Unsaved changes'],
    saved: ['نسخة محفوظة','Saved version'], source: ['نسخة المشروع','Project version'],
    recommended: ['نوصي به','Recommended'], missing: ['يلزم أصل','Missing asset'],
    verify: ['تحقّق من الدليل','Verify fact'], local: ['رسم محلي','Local drawing'],
    preview: ['معاينة تقريبية · Canvas','Approximate preview · Canvas'],
    silence: ['صمت مقصود','Intentional silence'], soundTest: ['مؤثرات محلية','Local FX'],
    noAudio: ['تعذّر تشغيل الصوت. راجع إعدادات المتصفح.','Sound unavailable. Check browser settings.'],
    noteHint: ['وش تحب يتغيّر في هذا المشهد؟','What should change in this scene?'],
    bad: ['لم ينجح التعديل. راجع البيانات وأعد المحاولة.','Change rejected. Check the data and try again.'],
    wrong: ['تحقق من معرّف المشروع وإصدار الصيغة.','Check the project ID and schema version.'],
    stale: ['تعارض النسخة. صدّر الخطة الحالية وادمج تغييراتك في أحدث نسخة.','Revision conflict. Export this plan and merge your changes into the latest revision.'],
    locked: ['القرار مقفول. افتح القفل صراحةً قبل تغييره.','Decision locked. Unlock it explicitly before changing it.'],
    badFile: ['تعذّرت قراءة الملف. اختر خطة JSON سليمة.','Cannot read this file. Choose a valid JSON plan.'],
    badRequest: ['استخدم كائن response وحده مع البدائل ومعرّف الاختيار الحالي.','Use the response object alone with options including the current selection.'],
    relink: ['أعد ربط الأصل في مجلد المشروع ثم أعد توليد المخطط.','Relink the asset in the project directory and rebuild the planner.'],
    merge: ['استبدال التعديلات غير المحفوظة بالنسخة المستوردة؟','Replace unsaved changes with the imported plan?'],
    loaded: ['تم استيراد الخطة.','Plan imported.'], revised: ['تم تحديث بدائل المشهد فقط.','Only this scene’s options changed.'],
    sent: ['طُلب تنزيل الملف. تأكّد من وجوده قبل الإغلاق.','Download requested. Check that the file arrived before closing.'],
    requested: ['طُلب تنزيل ملف للمشهد. أعطه إلى Codex ثم استورد الرد.','Scene request prepared. Give the downloaded file to Codex and import the response.'],
    wrote: ['اكتملت كتابة الملف.','File written successfully.'],
    changed: ['تغيّرت الخطة أثناء الحفظ. احفظ النسخة الأحدث أيضًا.','The plan changed during save. Save the current revision too.'],
    errorSave: ['تعذّر الحفظ. جرّب تصدير JSON.','Save failed. Try exporting JSON.'],
    zoomError: ['اختر تقريبًا بين 0 و8%.','Choose zoom between 0 and 8%.'],
    shorter: ['الخيار الحالي يركّز على الدليل المتاح.','One option fits the available proof.'],
    arrival: ['نقارن بين كشف الرقم مباشرةً وطرح سؤال قبل التسليم.','Compare an immediate reveal with a question before the handoff.'],
    contact: ['يكفي التكوين العام وتفصيل الحافة لفحص التماس.','The wide view and edge detail cover the contact test.'],
    result: ['الهدف قراءة النتيجة. نقارن الإيصال بختم التأكيد.','For a readable result, compare the receipt with a confirmation seal.'],
    limited: ['هذه البدائل مبنية على الأدلة المتاحة في الخطة.','These options use the evidence supplied with the plan.']
  };
  let plan, scene, frame, sequence = false, en = false, muted = true, running = false;
  let stored, fresh = true, pending = false, typing = false, download, raf, audioContext;
  const history = [];
  const t = key => words[key][Number(en)];
  const fps = () => plan.fps.num / plan.fps.den;
  const lo = s => s.range.inFrame;
  const hi = s => s.range.outFrameExclusive;
  const scope = () => sequence ? [0, plan.durationFrames] : [lo(scene), hi(scene)];
  const selected = s => s.options.find(o => o.id === s.selectedOptionId);
  const beat = (project, id) => project.scenes.find(s => s.beatId === id);
  const pad = n => String(n).padStart(2, '0');
  const time = n => (n / fps()).toFixed(3) + ' s';
  const same = (a,b) => {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    const keys = Object.keys(a);
    return Array.isArray(a) === Array.isArray(b) && keys.length === Object.keys(b).length &&
      keys.every(k => Object.hasOwn(b,k) && same(a[k],b[k]));
  };

  function notify(message, error = false, receipt = false) {
    put('notice', message);
    $('feedback').hidden = false;
    $('feedback').classList.toggle('error', error);
    $('receipt').hidden = !receipt;
  }
  function problem(error) {
    notify(t('bad') + ' ' + (error.message || error), true);
  }
  function guard(condition, message) { if (!condition) throw new Error(message); }

  // Never grant a file read to imported JSON. Existing linked assets are references
  // to the generated project's pre-checked manifest, never dynamic src attributes.
  function validate(candidate) {
    const base = window.INITIAL_PLAN;
    guard(candidate && candidate.schemaVersion === base.schemaVersion && candidate.projectId === base.projectId, t('wrong'));
    guard(Number.isSafeInteger(candidate.revision) && candidate.revision > 0, t('stale'));
    MDD.validate(candidate);
    guard(typeof candidate.title === 'string' && Number.isSafeInteger(candidate.durationFrames), t('badFile'));
    for (const asset of candidate.assets) {
      guard(asset.label===undefined || typeof asset.label==='string',asset.id + ' · ' + t('badFile'));
      if (asset.status === 'linked' || asset.path !== undefined) {
        guard(base.assets.some(a => same(asset, a)), asset.id + ' · ' + t('relink'));
      }
    }
    for (const s of candidate.scenes) {
      const valid = s.options.every(o => typeof o.label === 'string' && typeof o.reason === 'string') &&
        ['visual','copy','timing'].every(k => typeof s.locked[k] === 'boolean');
      guard(valid, s.beatId + ' · ' + t('badFile'));
    }
  }
  function lockGuard(next) {
    for (const s of plan.scenes) {
      const updated = beat(next,s.beatId);
      for (const k of ['visual','copy','timing']) {
        const recorded = k==='timing' && s.timing.source==='recorded';
        if (!s.locked[k] && !recorded) continue;
        const check = value => guard(value, s.beatId + ' · ' + t(k === 'timing' ? 'time' : k) + ' · ' + t('locked'));
        check(updated && (!s.locked[k] || updated.locked[k]));
        if (k === 'visual') {
          // Absolute frame numbers may change under a retime. Compare visual
          // settings separately, preserving entry length on an unchanged duration.
          const style = ({startFrame,settleFrame,holdUntilExclusive,...settings}) => settings;
          if (hi(s)-lo(s) === hi(updated)-lo(updated)) {
            check(s.motion.settleFrame-s.motion.startFrame===updated.motion.settleFrame-updated.motion.startFrame);
          }
          check(same(selected(s),selected(updated)) && s.anchor === updated.anchor && s.intent===updated.intent &&
            plan.kind===next.kind && same(style(s.motion),style(updated.motion)) &&
            same(s.assetIds,updated.assetIds) && same(s.factIds,updated.factIds) &&
            same(plan.design,next.design) && same(plan.brand,next.brand) && plan.width === next.width && plan.height === next.height);
          for (const prop of ['assets','facts']) {
            const ids = prop === 'assets' ? 'assetIds' : 'factIds';
            for (const id of [...s[ids],...selected(s)[ids]]) {
              check(same(plan[prop].find(x=>x.id===id),next[prop].find(x=>x.id===id)));
            }
          }
        } else if (k === 'copy') {
          check(s.script === updated.script && s.keyword === updated.keyword);
        } else {
          check(same(s.range,updated.range) && same(s.timing,updated.timing) && same(plan.fps,next.fps) &&
            ['startFrame','settleFrame','holdUntilExclusive'].every(name => s.motion[name] === updated.motion[name]) &&
            same(s.cueIds,updated.cueIds) && s.cueIds.every(id =>
              same(plan.cues.find(c=>c.cueId===id),next.cues.find(c=>c.cueId===id))));
        }
      }
    }
  }

  function localized() {
    document.documentElement.lang = en ? 'en' : 'ar';
    document.documentElement.dir = en ? 'ltr' : 'rtl';
    for (const el of all('[data-text]')) el.textContent = t(el.dataset.text);
    for (const el of all('[data-tip]')) tip(el,t(el.dataset.tip));
    put('lang', en ? 'العربية' : 'English');
    $('notes').placeholder = t('noteHint');
    $('beats').setAttribute('aria-label',t('script'));
    $('frame').setAttribute('aria-label',t('preview'));
    put('previewKind',t('preview'));
  }
  function status() {
    const dirty = pending || plan !== stored;
    $('dirty').dataset.state = dirty ? 'dirty' : 'clean';
    put('dirty', t(dirty ? 'unsaved' : fresh ? 'source' : 'saved'));
    put('revision', 'r' + plan.revision);
    $('undo').disabled = !history.length && !pending;
    if (plan !== download || pending) $('receipt').hidden = true;
  }
  function issues(s,o) {
    const warnings = [];
    for (const id of new Set([...s.assetIds,...o.assetIds])) {
      if (plan.assets.find(a=>a.id===id)?.status === 'missing') warnings.push(t('missing') + ' ' + id);
    }
    for (const id of new Set([...s.factIds,...o.factIds])) {
      if (plan.facts.find(f=>f.id===id)?.status === 'unresolved') warnings.push(t('verify') + ' ' + id);
    }
    return warnings;
  }
  function header() {
    document.title = plan.title + ' · ' + t('planner');
    put('title',plan.title);
    put('dimensions',plan.width + ' × ' + plan.height);
    put('fps',plan.fps.num + (plan.fps.den===1 ? '' : '/' + plan.fps.den) + ' fps');
    put('duration',time(plan.durationFrames));
    put('decisions',plan.scenes.filter(selected).length + '/' + plan.scenes.length + ' ' + t('selected'));
    const review = plan.scenes.filter(s=>s.options.some(o=>issues(s,o).length)).map(s=>s.beatId);
    put('issues',review.length ? t('conflicts') + ' ' + review.join(' · ') : t('noConflicts'));
    $('issues').classList.toggle('warning',!!review.length);
    status();
  }
  function thumb(s,option) {
    const canvas = node('canvas');
    const r = 290 / Math.max(plan.width, plan.height);
    canvas.width = Math.max(1,Math.round(plan.width*r));
    canvas.height = Math.max(1,Math.round(plan.height*r));
    const at = Math.min(hi(s)-1,s.motion.settleFrame+2);
    MDD.draw(canvas,plan,at,option);
    canvas.setAttribute('aria-hidden','true');
    return canvas;
  }
  function nav() {
    $('beats').replaceChildren();
    $('board').replaceChildren();
    $('board').hidden = !sequence;
    plan.scenes.forEach((s,i)=>{
      for (const kind of (sequence ? ['beats','board'] : ['beats'])) {
        const button = node('button');
        button.dataset.beat = s.beatId;
        tip(button,pad(i+1) + ' · ' + s.script);
        button.setAttribute('aria-current',s === scene);
        if (kind === 'board') {
          button.append(thumb(s,s.selectedOptionId),node('bdi','',pad(i+1) + ' · ' + selected(s).label));
        } else {
          button.append(pad(i+1));
          if (Object.values(s.locked).some(Boolean)) {
            const svg = $('visual').querySelector('svg').cloneNode(true);
            svg.querySelector('use').setAttribute('href','#lockIcon');
            button.append(svg);
          }
        }
        button.onclick = () => {
          pause();
          if (applyEdits()) {
            seek(beat(plan,s.beatId).timing.stressFrame,true);
            const active = $(kind).querySelector('[aria-current=true]');
            active.focus({preventScroll:true});
          }
        };
        $(kind).append(button);
      }
    });
  }
  function choices() {
    $('options').replaceChildren();
    const letter = i => String.fromCharCode(65+i);
    put('chosen',letter(scene.options.indexOf(selected(scene)))+' / '+scene.options.length);
    scene.options.forEach((o,i)=>{
      const el = node('button','option'), picked = selected(scene) === o;
      const warnings = issues(scene,o);
      el.dataset.option = o.id;
      el.disabled = !!warnings.length || (scene.locked.visual && !picked);
      el.setAttribute('aria-pressed',picked);
      const title = node('span','row');
      title.append(node('bdi','letter',letter(i)),node('bdi','',o.label));
      if (o.recommended) title.append(node('span','recommended',t('recommended')));
      if (picked) {
        const check = $('visual').querySelector('svg').cloneNode(true);
        check.querySelector('use').setAttribute('href','#checkIcon');
        title.append(check);
      }
      const details = node('span');
      const ids = [...new Set([...scene.assetIds,...o.assetIds])];
      const assets = ids.map(id=>{
        const asset = plan.assets.find(a=>a.id===id);
        return asset.id==='vector' && asset.status==='generated' ? t('local') : asset.label || id;
      });
      details.append(title,node('bdi','reason',o.reason),node('small','',assets.join(' · ')));
      if (warnings.length) details.append(node('small','warning',warnings.join(' · ')));
      el.append(thumb(scene,o.id),details);
      el.onclick = () => {
        pause();
        if (!applyEdits()) return;
        if (picked) { seek(scene.timing.stressFrame); return; }
        const next = clone(plan);
        beat(next,scene.beatId).selectedOptionId = o.id;
        change(next);
        $('options').querySelector('[aria-pressed=true]').focus({preventScroll:true});
      };
      $('options').append(el);
    });
    const n = scene.options.length;
    const reason = ['arrival','contact','result'].includes(scene.intent) ? scene.intent : 'limited';
    put('limit',n===4 ? '' : t(n===1 ? 'shorter' : reason));
  }
  function editor() {
    $('copyInput').value = scene.script;
    $('wordInput').value = scene.keyword;
    $('lengthInput').value = hi(scene)-lo(scene);
    $('zoomInput').value = Number((scene.motion.zoom*100).toFixed(6));
    $('copyInput').disabled = $('wordInput').disabled = scene.locked.copy;
    $('lengthInput').disabled = scene.locked.timing || scene.timing.source === 'recorded';
    $('zoomInput').disabled = scene.locked.visual;
    const cues = plan.cues.filter(c=>c.beatId===scene.beatId);
    $('sfx').value = cues.length>1 ? 'multi' : cues[0]?.source || 'none';
    $('sfx').disabled = $('lengthInput').disabled || cues.length>1;
    $('gain').value = cues[0]?.gain ?? -12;
    $('gain').disabled = $('sfx').disabled || !cues.length;
    for (const el of all('[data-lock]')) {
      const locked = scene.locked[el.dataset.lock];
      icon(el,locked?'lock':'open');
      pressed(el.id,locked);
    }
    $('notes').value = scene.notes;
    pending = false;
  }
  function inspect() {
    put('counter',pad(plan.scenes.indexOf(scene)+1)+' / '+pad(plan.scenes.length));
    put('range','[' + lo(scene) + ', ' + hi(scene) + ')  ·  ' + time(hi(scene)-lo(scene)));
    for (const prop of ['script','keyword','proof']) put(prop,scene[prop]);
    put('event','F'+scene.timing.stressFrame);
    put('timing',t(scene.timing.source));
    put('delta','');
    nav(); editor(); choices();
    const [a,b] = scope();
    $('seek').min = a;
    $('seek').max = b-1;
    $('markers').replaceChildren();
    for (const s of (sequence ? plan.scenes : [scene])) {
      for (const n of [s.timing.stressFrame,lo(s)]) {
        if (n===a && n===lo(s)) continue;
        const mark = node('i',n===lo(s)?'cut':'');
        mark.style.left = (n-a)/Math.max(1,b-a-1)*100 + '%';
        $('markers').append(mark);
      }
    }
    pressed('single',!sequence); pressed('all',sequence);
    audioLabel();
  }
  function seek(n, jump = false) {
    const [a,b] = jump ? [0,plan.durationFrames] : scope();
    frame = Math.min(b-1,Math.max(a,n));
    const current = plan.scenes.find(s=>frame>=lo(s)&&frame<hi(s));
    if (scene !== current || jump) {
      scene = current;
      inspect();
    }
    MDD.draw($('frame'),plan,frame);
    $('seek').value = frame;
    put('frameNo','F '+frame+' / '+(plan.durationFrames-1));
    put('local',scene.beatId+' · +' + (frame-lo(scene)) + 'f');
    put('clock',time(frame));
    $('back').disabled = frame === scope()[0];
    $('next').disabled = frame === scope()[1]-1;
  }
  function refresh(n) {
    localized(); header();
    $('frame').width = plan.width; $('frame').height = plan.height;
    $('screen').style.setProperty('--ratio',plan.width/plan.height);
    $('safe').classList.toggle('other',plan.width/plan.height>.8);
    pressed('guides',!$('safe').hidden);
    seek(n,true); playLabel();
  }

  // Preview clock is disposable. Every pose is drawn directly from a global frame.
  function playLabel() {
    icon($('play'),running?'pause':'play');
    tip($('play'),t(running?'pause':'play'));
  }
  function pause() {
    cancelAnimationFrame(raf);
    running = false;
    playLabel();
  }
  function audioLabel() {
    const cues = MDD.audio(plan).filter(c=>sequence || c.beatId===scene.beatId);
    icon($('mute'),muted?'mute':'speaker');
    pressed('mute',muted);
    put('cue',cues.length ? t('soundTest')+' · '+cues.map(c=>'F'+c.eventFrame).join(', ') : t('silence'));
  }
  function impact(cue) {
    if (muted || !audioContext) return;
    // Match scripts/foley.py at its source rate. The browser handles resampling.
    const ac = audioContext, sr = 48000;
    const buffer = ac.createBuffer(1,Math.round(sr*cue.tail),sr);
    const data = buffer.getChannelData(0), gain = 10**(cue.gain/20);
    let seed = 57, body = 0;
    for (let i=0;i<data.length;i++) {
      seed = seed*16807 % (2**31 - 1);
      const raw = seed/2**30 - 1, t = i/sr;
      body += .14*(raw-body);
      const edge = raw-body;
      let value;
      switch (cue.source) {
        case 'synth:contact': value=.34*edge*Math.exp(-390*t)+1.15*body*Math.exp(-39*t); break;
        case 'synth:click': value=.78*edge*Math.exp(-265*t); break;
        case 'synth:paper': value=(.30*edge+.32*body)*Math.exp(-13*t)*(.6+.4*Math.abs(raw)); break;
        case 'synth:air': value=.9*body*Math.sin(Math.PI*i/data.length)**2; break;
        default: return;
      }
      data[i] = value*gain*Math.min(1,(data.length-i)/48);
    }
    const source = ac.createBufferSource();
    source.buffer = buffer;
    source.connect(ac.destination);
    source.start();
  }
  function play(restart = false) {
    pause();
    if (!applyEdits()) return;
    const [a,b] = scope();
    if (restart || frame===b-1) seek(a);
    running = true;
    playLabel();
    const start = performance.now(), first = frame, rate = fps()*Number($('speed').value);
    let previous = first-1;
    const tick = now => {
      if (!running) return;
      const target = Math.min(b-1,first+Math.floor(Math.max(0,now-start)*rate/1000));
      if (target!==frame) seek(target);
      for (const cue of MDD.audio(plan)) {
        if (previous < cue.eventFrame && cue.eventFrame <= target) impact(cue);
      }
      previous = target;
      if (target===b-1) pause();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  // Each change is staged on a copy. Keep versions monotonic across undo.
  function commit(next, focus, group = false, fromFile = false) {
    validate(next);
    if (!group) {
      history.push({plan, frame});
      if (history.length>50) history.shift();
    }
    if (fromFile) { stored = next; fresh = false; }
    $('feedback').hidden = true;
    plan = next;
    frame = focus;
  }
  function change(next, n=frame, delta='', unlock=false) {
    try {
      next.revision = plan.revision+1;
      if (!unlock) lockGuard(next);
      commit(next,n);
      refresh(n);
      put('delta',delta);
      return true;
    } catch(e) { problem(e); return false; }
  }
  function editEffect(next,s,changes) {
    if ($('sfx').disabled) return;
    const prev = next.cues.find(c=>c.beatId===s.beatId);
    const source = $('sfx').value, gain = $('gain').valueAsNumber;
    if ((prev?.source || 'none') === source && (!prev || prev.gain===gain)) return;
    const oldLabel = prev ? prev.source+' '+prev.gain+' dB' : t('silent');
    const label = source==='none' ? t('silent') : source+' '+gain+' dB';
    changes.push(t('sfx')+' · '+oldLabel+' → '+label);
    next.cues = next.cues.filter(c=>c.beatId!==s.beatId);
    s.cueIds = [];
    if (source==='none') return;
    const [eventId,tail,envelope] = MDD.effects[source];
    const base = 'fx-'+s.beatId.slice(0,80);
    let cueId = prev?.cueId || base;
    for(let n=1;next.cues.some(c=>c.cueId===cueId);n++) cueId=base+'-'+n;
    const cue = prev?.source===source ? {...prev,gain,review:'pending'} : {
      cueId, beatId:s.beatId, eventId, source, bus:'fx', envelope, tail, gain,
      eventFrame:MDD.eventFrame(s,{eventId}), transientOffset:0, trim:0, review:'pending',
      license:'original noise synthesis', attribution:'self', handoff:'recipe included',
      ducking:'check against speech'
    };
    next.cues.push(cue);
    s.cueIds = [cueId];
  }
  $('sfx').oninput = () => { $('gain').disabled = $('sfx').value==='none'; };
  function applyEdits() {
    if (!pending) return true;
    if (!$('changes').reportValidity()) return false;
    try {
      const old = hi(scene)-lo(scene);
      const length = $('lengthInput').valueAsNumber, zoom = $('zoomInput').valueAsNumber/100;
      guard(zoom>=0 && zoom<=.08,t('zoomError'));
      const next = length===old ? clone(plan) : MDD.retime(plan,scene.beatId,length);
      const s = beat(next,scene.beatId);
      const changes = [];
      const diff = (key,before,after) => {
        if (before!==after) changes.push(t(key)+' · '+before+' → '+after);
      };
      diff('frames',old,length);
      diff('keyword',scene.keyword,s.keyword=$('wordInput').value);
      diff('line',scene.script,s.script=$('copyInput').value);
      diff('zoom',Number((scene.motion.zoom*100).toFixed(6)),Number((zoom*100).toFixed(6)));
      if (!scene.locked.visual) s.motion.zoom=zoom;
      editEffect(next,s,changes);
      if (!changes.length) { pending=false; status(); return true; }
      return change(next,s.timing.stressFrame,s.beatId+'\n'+changes.join('\n'));
    } catch (e) { problem(e); return false; }
  }
  $('changes').oninput = () => { pause(); pending=true; status(); };
  $('changes').onsubmit = event => { event.preventDefault(); applyEdits(); };
  $('notes').onfocus = () => { pause(); applyEdits(); };
  $('notes').onblur = () => { typing=false; };
  $('notes').oninput = () => {
    const next = clone(plan);
    beat(next,scene.beatId).notes = $('notes').value;
    next.revision++;
    commit(next,frame,typing);
    scene = beat(plan,scene.beatId);
    typing = true;
    status();
  };
  for (const el of all('[data-lock]')) el.onclick = () => {
    pause();
    if (!applyEdits()) return;
    const next = clone(plan), k=el.dataset.lock;
    beat(next,scene.beatId).locked[k] = !scene.locked[k];
    change(next,frame,'',true);
  };
  $('undo').onclick = () => {
    pause();
    if (pending) { editor(); status(); $('feedback').hidden=true; return; }
    const last = history.pop();
    if (!last) return;
    plan = {...last.plan,revision:plan.revision+1};
    $('feedback').hidden = true;
    refresh(last.frame);
  };

  function name() {
    return plan.projectId.replace(/[^A-Za-z0-9_\u0600-\u06ff-]/g,'_')+'-r'+plan.revision;
  }
  function json(obj) { return JSON.stringify(obj,null,2)+'\n'; }
  function send(obj,filename) {
    const url = URL.createObjectURL(new Blob([json(obj)],{type:'application/json'}));
    const link = node('a');
    link.href=url;
    link.download=filename+'.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function exportPlan() {
    pause();
    if (!applyEdits()) return;
    send(plan,name());
    download=plan;
    notify(t('sent'),false,true);
  }
  $('export').onclick = exportPlan;
  $('close').onclick = () => { $('feedback').hidden=true; };
  $('receipt').onclick = () => {
    if (download === plan && !pending) { stored=plan; fresh=false; status(); }
    $('feedback').hidden=true;
  };
  $('save').onclick = async () => {
    pause();
    if (!applyEdits()) return;
    if (!window.showSaveFilePicker) return exportPlan();
    const copy=plan;
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName:name()+'.json',types:[{description:'JSON',accept:{'application/json':['.json']}}]
      });
      const stream = await handle.createWritable();
      await stream.write(json(copy));
      await stream.close();
      if (copy===plan && !pending) { stored=plan; fresh=false; status(); notify(t('wrote')); }
      else notify(t('changed'));
    } catch(e) { if (e.name!=='AbortError') notify(t('errorSave'),true); }
  };
  $('request').onclick = () => {
    pause();
    if (!applyEdits()) return;
    const {schemaVersion,projectId,revision}=plan;
    const base={schemaVersion,projectId,revision,beatId:scene.beatId};
    send({...base,type:'mdd.scene-request',scene,assets:plan.assets,facts:plan.facts,
      response:{...base,type:'mdd.scene-update',options:scene.options}},name()+'-'+scene.beatId+'-request');
    notify(t('requested'));
  };
  function updateOptions(data) {
    guard(Object.keys(data).sort().join(',')==='beatId,options,projectId,revision,schemaVersion,type',t('badRequest'));
    guard(plan.revision === data.revision,t('stale'));
    const next = clone(plan), s = beat(next,data.beatId);
    guard(s && Array.isArray(data.options) && data.options.some(o=>o.id===s.selectedOptionId),t('badRequest'));
    s.options = data.options;
    validate(next);
    lockGuard(next);
    if (change(next,s.timing.stressFrame)) notify(t('revised'));
  }
  function importData(data) {
    guard(data?.projectId===plan.projectId && data.schemaVersion===plan.schemaVersion,t('wrong'));
    if (data.type==='mdd.scene-update') return updateOptions(data);
    guard(!data.type,t('badRequest'));
    validate(data);
    guard(data.revision>plan.revision || same(data,plan),t('stale'));
    lockGuard(data);
    if ((plan!==stored || pending) && !confirm(t('merge'))) return;
    const target = data.scenes.find(s=>!same(s,beat(plan,s.beatId))) || beat(data,scene.beatId) || data.scenes[0];
    commit(data,target.timing.stressFrame,false,true);
    refresh(frame);
    notify(t('loaded'));
  }
  $('import').onclick = () => { pause(); if (applyEdits()) $('file').click(); };
  $('file').onchange = async () => {
    const file=$('file').files[0];
    $('file').value='';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      pause();
      if (applyEdits()) importData(data);
    } catch (e) { problem(e instanceof SyntaxError ? t('badFile') : e); }
  };
  window.addEventListener('beforeunload',e=>{
    if (pending || plan!==stored) { e.preventDefault(); e.returnValue=true; }
  });

  $('lang').onclick = () => {
    pause();
    if (!applyEdits()) return;
    en=!en;
    $('feedback').hidden=true;
    refresh(frame);
  };
  for (const id of ['single','all']) $(id).onclick = () => {
    pause();
    if (!applyEdits()) return;
    sequence = id==='all';
    seek(frame,true);
  };
  $('guides').onclick = () => {
    $('safe').hidden=!$('safe').hidden;
    pressed('guides',!$('safe').hidden);
  };
  $('mute').onclick = async () => {
    muted=!muted;
    audioLabel();
    if (!muted) {
      try {
        audioContext ||= new AudioContext();
        await audioContext.resume();
      } catch { muted=true; audioLabel(); notify(t('noAudio'),true); }
    }
  };
  $('play').onclick = () => running ? pause() : play();
  $('replay').onclick = () => play(true);
  $('speed').onchange = () => { if (running) play(); };
  function move(n) { pause(); if (applyEdits()) seek(n); }
  $('seek').oninput = () => move($('seek').valueAsNumber);
  $('back').onclick = () => move(frame-1);
  $('next').onclick = () => move(frame+1);
  $('stress').onclick = () => move(scene.timing.stressFrame);
  document.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select')) return;
    if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
      e.preventDefault();
      move(frame+(e.key==='ArrowRight'?1:-1));
    } else if (e.code==='Space' && !e.target.closest('button,summary,a')) {
      e.preventDefault();
      if (!e.repeat) $('play').click();
    }
  });
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause(); });
  try {
    plan = stored = clone(window.INITIAL_PLAN);
    validate(plan);
    en = plan.language==='en';
    const first = plan.scenes.find(s=>s.options.length===4) || plan.scenes[0];
    refresh(first.timing.stressFrame);
  } catch (e) {
    $('close').title='Close';
    notify(t('badFile')+' '+e.message,true);
    document.querySelector('main').inert=true;
  }
})();
