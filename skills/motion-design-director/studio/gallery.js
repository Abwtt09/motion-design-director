(() => {
'use strict';
const $=id=>document.getElementById(id);
const {entries,draw}=window.MotionAtlas;
let selected=entries.find(e=>e.id===location.hash.slice(1))||entries[0];
let lang='ar',kind='',frame=0,raf=0,preview=true;
const trans=s=>s.split('|')[lang==='ar'?0:1];
const name=e=>e[lang];
const make=(tag,text,parent)=>{
  const el=document.createElement(tag); el.textContent=text;parent.append(el);return el;
};
function filters(){
  $('fields').replaceChildren();
  for(const [field,label,values] of [
    ['family','العنصر|Element',[...new Set(entries.map(e=>e.family))].sort()],
    ['weight','الوزن|Weight',['light','neutral','heavy']],
    ['length','المدة|Length',['≤ 1 s','1–2 s','> 2 s']],
    ['language','اللغة|Language',['ar','en']],
    ['engine','المحرك|Engine',['canvas','Remotion','HyperFrames']]
  ]){
    const el=make('select','',$('fields'));el.id=field;el.setAttribute('aria-label',trans(label));
    make('option',trans(label),el).value='';
    for(const val of values)make('option',val,el);
    el.onchange=list;
  }
}
function list(){
  const types={'':'الكل|All',motion:'حركة|Motion',transition:'انتقال|Cuts',look:'أسلوب|Looks',scene:'مشهد|Scenes'};
  $('tabs').replaceChildren();
  for(const [id,label] of Object.entries(types)){
    const btn=make('button',trans(label)+' · '+entries.filter(e=>!id||e.kind===id).length,$('tabs'));
    btn.setAttribute('aria-pressed',String(kind===id));btn.onclick=()=>{kind=id;list();$('tabs').children[Object.keys(types).indexOf(id)].focus()};
  }
  const q=$('q').value.trim().toLowerCase().split(/\s+/);
  const val=id=>$(id).value;
  const hits=entries.filter(e=>
    (!kind||e.kind===kind)&&(!val('family')||e.family===val('family'))&&(!val('weight')||e.weight===val('weight'))&&
    (!val('language')||e.languages.includes(val('language')))&&
    (!val('engine')||e.engines[val('engine')]==='Interactive schematic preview')&&
    (!val('length')||$('length').selectedIndex===(e.duration<=1?1:e.duration<=2?2:3))&&
    q.every(term=>[e.ar,e.en,e.id,e.goal,e.example,e.requires,e.reject].join(' ').toLowerCase().includes(term)));
  $('list').replaceChildren();
  $('results').textContent=hits.length+' / '+entries.length;
  for(const e of hits){
    const btn=make('button',name(e),$('list'));btn.dataset.id=e.id;
    make('code',e.id,btn).dir='ltr';btn.onclick=()=>{location.hash=e.id;select(e)};
  }
  if(!hits.length)make('p',trans('لا توجد معاينة تطابق التصفية|No matching previews'),$('list'));
  highlight();
}
function highlight(){
  for(const b of $('list').querySelectorAll('button'))b.setAttribute('aria-current',String(b.dataset.id===selected.id));
}
function seek(n){
  preview=false;
  frame=Math.round(Math.max(0,Math.min(n,selected.frames-1)));
  $('seek').value=frame;
  $('frame').textContent=frame+' / '+(selected.frames-1);
  draw($('study'),selected.id,frame/(selected.frames-1),lang);
  $('alt').hidden=!$('compare').checked;
  if(!$('alt').hidden)draw($('quiet'),selected.id,frame/(selected.frames-1),lang,true);
}
function stop(){
  cancelAnimationFrame(raf);raf=0;
  $('play').textContent=trans('تشغيل|Play');
}
function play(from){
  stop();
  const start=performance.now(),rate=Number($('speed').value);
  const step=now=>{
    seek(from+Math.floor(Math.max(0,now-start)*.03*rate));
    if(frame===selected.frames-1)stop();else raf=requestAnimationFrame(step);
  };
  $('play').textContent=trans('توقف|Pause');step(start);
}
const steps=[0,.25,.5,.75,1];
function select(e){
  stop();selected=e;highlight();
  $('title').textContent=name(e)+'  /  '+(lang==='ar'?e.en:e.ar);
  $('id').textContent=e.id;$('time').textContent=e.duration.toFixed(2)+' s  ·  30 fps';
  const tips={
    'shape.morph':'تتبّع الحافة من دائرة إلى مربّع مستدير. قارن التحوّل بقطع مباشر.',
    'ui.overlap':'تابع البطاقات من اليمين. تبدأ كل بطاقة بعد خمسة إطارات من السابقة.',
    'physics.bounce':'راقب تجاوز المؤشر لخط التوقف بنسبة ٦٪ من المسافة ثم استقراره.',
    'physics.anticipation':'لاحظ التراجع القصير قبل الانطلاق. قارن بزمن الوصول دون تمهيد.',
    'secondary.wiggle':'راقب الأطراف على سرعة ١×. يبقى النص ثابتًا طوال التجربة.'
  };
  const localized=lang==='ar'&&tips[e.id];
  $('goal').textContent=localized||e.goal;
  $('goal').lang=localized?'ar':'en';
  $('goal').dir=localized?'rtl':'ltr';
  $('study').setAttribute('aria-label',name(e));
  $('quiet').setAttribute('aria-label',e.quiet);
  $('seek').max=e.frames-1;
  $('strip').replaceChildren();
  for(const p of steps){
    const b=make('button','',$('strip')),cv=make('canvas','',b);
    cv.width=360;cv.height=204;draw(cv,e.id,p*e.settle,lang);
    b.append(p*100+'%');b.onclick=()=>{stop();seek(e.move*p)};
  }
  $('record').replaceChildren();
  for(const [key,v] of Object.entries(e)){
    make('dt',key,$('record'));
    make('dd',typeof v==='object'?JSON.stringify(v,null,2):String(v),$('record'));
  }
  $('note').textContent=trans('دراسة صامتة على Canvas بمواد توضيحية. الشريط يعرض خمس لحظات من الحركة. الفحص على محركات الإنتاج منفصل.|Silent Canvas study using illustrative data. The strip samples five moments within the move. Production engine checks are separate.');
  seek(Math.round(e.move*.5));preview=true;
}
function localize(){
  const doc=document.documentElement;doc.lang=lang;doc.dir=lang==='ar'?'rtl':'ltr';
  $('lang').textContent=trans('English|العربية');
  document.querySelectorAll('[data-label]').forEach(el=>{el.textContent=trans(el.dataset.label)});
  $('q').placeholder=trans('ابحث بالهدف أو الاسم أو المعرّف|Find goal, title or ID');
  const active=[...$('fields').children].map(x=>x.value);
  filters();active.forEach((v,i)=>$('fields').children[i].value=v);
  list();select(selected);
}
function save(canvas,suffix){
  const a=document.createElement('a');
  a.download=selected.id+'-'+suffix+'.png';a.href=canvas.toDataURL('image/png');a.click();
}
$('sheet').onclick=()=>{
  const out=document.createElement('canvas');out.width=3600;out.height=408;
  const cv=document.createElement('canvas');cv.width=720;cv.height=408;
  steps.forEach((p,i)=>{draw(cv,selected.id,p*selected.settle,lang);out.getContext('2d').drawImage(cv,720*i,0)});
  save(out,'strip');
};
$('still').onclick=()=>save($('study'),frame);
$('reset').onclick=()=>{kind='';$('q').value='';filters();list()};
$('lang').onclick=()=>{lang=lang==='ar'?'en':'ar';localize()};
$('q').oninput=list;
$('play').onclick=()=>raf?stop():play(preview||frame>=selected.frames-1?0:frame);
$('speed').onchange=()=>{if(raf)play(frame)};
$('again').onclick=()=>play(0);
$('prev').onclick=()=>{stop();seek(frame-1)};
$('next').onclick=()=>{stop();seek(frame+1)};
$('settle').onclick=()=>{stop();seek(selected.move)};
$('seek').oninput=()=>{stop();seek(Number($('seek').value))};
$('compare').onchange=()=>{const wasPreview=preview;seek(frame);preview=wasPreview};
window.addEventListener('hashchange',()=>{
  const e=entries.find(e=>e.id===location.hash.slice(1))||entries[0];
  if(e!==selected)select(e);
});
document.fonts.ready.then(localize);
})();
