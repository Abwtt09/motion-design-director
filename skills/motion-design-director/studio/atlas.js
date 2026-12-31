/* A study uses normalized local time including its read hold. No timeline state. */
(() => {
"use strict";
const entries=[], paint=new Map();
const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=u=>clamp(u)**2*(3-2*clamp(u)), tau=Math.PI*2;
function ease(x, enter=false) {
  if (x<=0 || x>=1) return clamp(x);
  const bez=(t,a,b)=>3*(1-t)**2*t*a+3*(1-t)*t*t*b+t**3;
  let a=0,b=1;
  for(let i=0;i<24;i++){
    const t=(a+b)/2;
    if (bez(t,enter ? .16 : .65,enter ? .3 : .35)<x) a=t; else b=t;
  }
  return bez((a+b)/2,enter?1:0,1);
}
function rebound(u,from,to,ratio=.06){
  const t=clamp(u);
  const p=t<=.5?(1+ratio)*smooth(2*t)
    :t<=.75?1+mix(ratio,-ratio/4,smooth((t-.5)*4))
    :1-mix(ratio/4,0,smooth((t-.75)*4));
  return mix(from,to,p);
}
function contour(u){
  // Sample both boundaries on identical clockwise rays, starting at twelve.
  return Array.from({length:96},(_,i)=>{
    const x=Math.sin(i*tau/96), y=-Math.cos(i*tau/96);
    const r=mix(102,113/(x**6+y**6)**(1/6),u);
    return [360+r*x,200+r*y];
  });
}
function overlap(duration=18,gap=5,count=3){
  return Array.from({length:count},(_,i)=>[gap*i,gap*i+duration]);
}
function wiggle(t,seconds,phase=0,amplitude=4,hz=.5){
  return amplitude*smooth(t*5)*smooth((1-t)*5)*Math.sin(phase+t*seconds*tau*hz);
}
function launch(u,pull=.04){return u<.16?-pull*smooth(u/.16):mix(-pull,1,ease((u-.16)/.84))}

const paper='#f4efdd', ink='#192924', hot='#cb4017', tint='#cdc9b6', sage='#44735e', honey='#f8bc36';
const trio=fn=>[0,1,2].forEach(fn);
function draw(canvas,id,progress,lang='ar',quiet=false,options={}){
  const record=entries.find(e=>e.id===id);
  if (!record || !Number.isFinite(progress)) throw Error('Expected a study id and finite progress');
  const params={};
  for(const [name,range] of Object.entries(record.parameters)){
    const value=options[name]??range.default;
    if(!Number.isFinite(value)||value<range.min||value>range.max||(name==='gap'&&!Number.isInteger(value))){
      throw RangeError(name+' must be within '+range.min+'–'+range.max+' '+range.unit);
    }
    params[name]=value;
  }
  for(const name of Object.keys(options))if(!Object.hasOwn(params,name))throw Error('Unknown parameter '+name);
  const c=canvas.getContext('2d');
  const u=clamp(progress/record.settle);
  const rtl=lang==='ar', L=(ar,en)=>rtl?ar:en;
  const fill=(color)=>{c.fillStyle=color;c.fill()};
  const box=(x,y,w,h,k=ink,r=0)=>{c.beginPath();c.roundRect(x,y,w,h,r);fill(k)};
  const dot=(x,y,r,k=hot)=>{c.beginPath();c.arc(x,y,Math.max(r,0),0,tau);fill(k)};
  const path=(pts,k=ink,w=0)=>{
    c.beginPath();
    pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}else fill(k);
  };
  const label=(s,x=360,y=200,size=50,k=ink,weight=700)=>{
    c.textAlign='center'; c.direction=rtl?'rtl':'ltr'; c.textBaseline='middle';
    c.font=weight+' '+size+'px Arial, sans-serif';
    c.fillStyle=k; c.fillText(s,x,y);
  };
  const layer=(fn)=>{c.save();try{fn()}finally{c.restore()}};
  const clip=(x,y,w,h,fn)=>layer(()=>{c.beginPath();c.rect(x,y,w,h);c.clip();fn()});
  const orbit=(x,y,a,fn)=>layer(()=>{c.translate(x,y);c.rotate(a);fn()});
  const fade=(a,fn)=>layer(()=>{c.globalAlpha=clamp(a);fn()});
  const rule=(x,y,X,Y,k=tint,w=3)=>path([[x,y],[X,Y]],k,w);
  const ring=(x,y,r,k=ink,w=4,f=1)=>{
    // Some canvas backends drop a full circle starting at a negative angle.
    const start=tau*.75;
    c.beginPath();c.arc(x,y,r,start,start+tau*f);c.strokeStyle=k;c.lineWidth=w;c.stroke();
  };
  const tick=(x,y,k=paper)=>path([[x-20,y],[x-6,y+14],[x+23,y-15]],k,8);
  const pin=(x,y)=>{path([[x-26,y-30],[x,y],[x+26,y-30]],hot);dot(x,y-42,29);dot(x,y-42,12,paper)};
  const plinth=(x=360,y=175)=>{box(x-105,y,210,128,ink,15);box(x-68,y+35,136,12,sage,5)};
  const art=(x=360,y=200,r=88)=>{dot(x,y,r,hot);dot(x,y,.55*r,paper);dot(x,y,.28*r,ink)};
  const header=L('مَسار التجربة','Field notes'), word=L('النتيجة','Result');
  const test=L('نموذج تجريبي','Prototype');
  const set={c,box,dot,path,label,layer,clip,orbit,fade,rule,ring,tick,pin,plinth,art,header,word,test,L,rtl};
  layer(()=>{
    c.setTransform(canvas.width/720,0,0,canvas.height/408,0,0);
    box(0,0,720,408,paper);
    const p=record.curve==='entry'?ease(u,true):ease(u);
    layer(()=>{
      c.translate(360,184);
      c.scale(params.scale,params.scale);
      c.translate(-360,-184);
      paint.get(id)({...set,params,quiet,u,t:quiet?Number(u>=.5):u,p:quiet?Number(u>=.5):p});
    });
    box(0,368,720,40,paper);
    label(test,360,388,24,sage);
  });
}

const defaultParams={scale:{unit:'fraction of study board',min:.8,max:1,default:1}};
function register(kind,family,key,title,goal,requires,start,end,reject,fn,extra={}){
  const id=kind==='motion'?family+'.'+key:kind+'.'+key;
  if(paint.has(id))throw Error('Repeated id '+id);
  const ar=title.split('|')[0],en=title.split('|')[1];
  const move=extra.move??(family==='text'?12:family==='camera'?60:kind==='transition'?12:kind==='motion'?21:48);
  const frames=move+(kind==='scene'?42:kind==='transition'?18:24);
  const anchor=extra.anchor??'Hero centre, 360 × 200 on a 720 × 408 board';
  const settle=move/(frames-1),peak=(extra.peak??.5)*settle;
  const curve=extra.curve??(family==='text'?'entry':'spatial');
  const weight=extra.weight??(family==='physics'||family==='product'?'heavy':family==='secondary'?'light':'neutral');
  const record={id,ar,en,kind,family,goal,weight,requires,start,end,reject,anchor,move,frames,curve,
    duration:frames/30,peak,settle,keys:{start:0,peak,settle,last:1},parameters:{...defaultParams,...extra.params},
    use:goal+' · '+requires,example:start+' → '+end,quiet:'Hold A, cut to B midway',
    arabic:'Shape complete words. Reserve marks and descenders. Isolate Latin runs. Keep units together.',
    cue:'Silence',invoke:"MotionAtlas.draw(canvas, '"+id+"', 0.5, 'ar')",
    languages:['ar','en'],engines:{canvas:'Interactive schematic preview',HyperFrames:'No atlas adapter',Remotion:'No atlas adapter'},
    ...extra};
  delete record.params;
  record.peak=peak;
  entries.push(record);paint.set(id,fn);
}
const motion=(family,key,...args)=>register('motion',family,key,...args);
motion('shape','morph','تحوّل الشكل|Morph','Show one token changing role','Two closed outlines with equal winding',
  'Circle','Soft square','Topology changes, protected marks or survey geometry',
  ({path,p,dot})=>{path(contour(p),hot);dot(360,200,46,paper);dot(360,200,17,ink)}, {move:18,curve:'spatial'});
motion('ui','overlap','تداخل البطاقات|Overlap','Read a queue in arrival order','Three related layers',
  'Empty tray','All three docked','Simultaneous or independent priorities',
  ({u,quiet,box,label,dot,fade,rtl,params})=>overlap(18,params.gap).forEach(([a,b],i)=>{
    const p=quiet?Number(u>=.5):ease((u*27-a)/(b-a-1),true);
    const x=rtl?480-i*190:80+i*190,y=95+85*(1-p);
    fade(p,()=>{box(x,y,160,200,[ink,sage,hot][i],12);dot(x+40,y+38,12,paper);label('0'+(i+1),x+80,y+130,60,paper)});
  }),{move:27,curve:'entry per layer',anchor:'Tray baseline y=295',channels:overlap(),peak:10/27,
    params:{gap:{unit:'frames at 30 Hz',min:3,max:5,default:5}}});
motion('physics','bounce','الارتداد|Bounce','Confirm a light detent','A spring-loaded marker, free clearance',
  'x=136','x=550','Arabic titles, prices, place names, disclosures or rigid contact',
  ({rule,dot,u,quiet,label,params})=>{
    rule(136,200,550,200,tint,14);rule(550,100,550,300,ink);
    dot(quiet?mix(136,550,smooth(u)):rebound(u,136,550,params.ratio),200,40);
    label((quiet?0:Math.round(params.ratio*1000)/10)+'%',550,65,32);
  },{move:24,weight:'light',curve:'Damped Hermite lobes',quiet:'Monotone, 0% overshoot',anchor:'Rail stop x=550',
    params:{ratio:{unit:'fraction of travel',min:0,max:.10,default:.06}}});
motion('physics','anticipation','تمهيد الانطلاق|Anticipation','Prepare a long throw','Room behind the start line',
  'At gate','Across the rail','No runway or action already under way',
  ({u,quiet,box,rule,path,params})=>{
    const x=140+415*(quiet?ease(u):launch(u,params.pull));
    rule(140,113,140,287);rule(555,113,555,287);
    box(x-42,158,84,84,ink,16);path([[x-12,178],[x+20,200],[x-12,222]],honey,9);
  },{move:21,peak:.16,curve:'16% preparation then spatial',quiet:'Launch directly',anchor:'Gate x=140',
    params:{pull:{unit:'fraction of travel',min:.02,max:.06,default:.04}}});
motion('secondary','wiggle','طفو هادئ|Wiggle','Keep a fringe alive under a stable headline','An isolated decorative layer',
  'Rest','Same rest','Never apply to the reading layer',
  ({u,quiet,box,orbit,label,header,params})=>{
    label(header);
    [[125,110],[600,286],[145,280],[590,96]].forEach(([x,y],i)=>{
      const v=quiet?0:wiggle(u,4,i,params.amplitude,params.frequency)*720/1080;
      orbit(x,y+v,.6+v/30,()=>box(-27,-19,54,38,i%2?hot:sage,18));
    });
  },{move:120,curve:'0.5 Hz phase offsets, smooth 20% ends',quiet:'Static ornaments',
    params:{amplitude:{unit:'px at 1080 wide',min:2,max:6,default:6},frequency:{unit:'Hz',min:.25,max:.65,default:.5}}});


function transition(family,key,title,match,gaze,velocity,overlapFrames,cut,fn){
  register('transition',family,key,title,'Connect through '+match,'Matched source handles',
    'Outgoing · '+match,'Incoming · '+gaze,cut,fn,{anchor:gaze,velocity,overlapFrames,
      move:overlapFrames||12,curve:overlapFrames?'spatial':'midpoint cut',
      durationRule:overlapFrames?'Subtract '+overlapFrames+' frames once when assembling raw handles. Do not shorten a final timeline.':'No change'});
}
transition('match','iris','مطابقة الدائرة|Disc match','same disc radius','Centre','Still',0,'No circle in the next frame',
  ({t,dot,art,box})=>{if(t<.5)dot(360,200,100);else{box(0,0,720,408,sage);art(360,200,100)}});
transition('cover','shutter','حجب بالعمود|Pillar pass','solid foreground fills frame at cut','Centre','Right',12,'Transparency leaks the cut',
  ({t,p,art,plinth,box})=>{if(t<.5)art();else plinth();box(1520*p-760,0,760,408,sage)});
transition('camera','track','عدسة تتبّع|Track through','same table height and lens','Shelf y=300','Left',15,'Horizon mismatch',
  ({p,box,art,plinth})=>{box(0,300,720,108,tint);art(360-720*p,210,90);plinth(1080-720*p,172)});
transition('state','open','من المؤشر إلى اللوحة|Tile expands','tile becomes detail','Centre datum','Radial',12,'Unrelated destination',
  ({box,p,label,fade,word})=>{box(312-190*p,152-68*p,96+380*p,96+136*p,ink,48-34*p);fade(2*p-1,()=>label(word,360,200,53,paper))});
transition('action','hit','قطع على التلامس|Seat cut','lid contact at the same instant','Lid seam','Down to rest',0,'Contact absent',
  ({plinth,box,t,c})=>{if(t<.5){c.translate(-360,-175);c.scale(2,2)}plinth();box(255,37+96*clamp(2*t),210,42,hot,7)});
transition('layout','divide','تقسيم المقارنة|Make room','one view yields half the stage','Middle seam','Diverging',12,'Incompatible scales',
  ({art,p,clip,box})=>{art(360-180*p);clip(720-360*p,0,360,408,()=>{box(360,0,360,408,tint);art(900-360*p,200,110)})});

// Production direction is separate from the monochrome schematic, and never a brand preset.
const lighting={
  editorial:['Diffuse frontal','Print and cut paper','Strong ink to paper separation'],
  space:['High side key','Matte planes','Separate volume by occlusion'],
  product:['Raking key','Sample the approved finish','Edge against midtone'],
  digital:['Emissive plane','Flat interface','State emphasis with shape and tone'],
  story:['Soft overhead','Diagram on paper','Action before annotation']
};
const layouts={
  folio:['medium',36,38,'Locked','One chapter index'],
  arcade:['dense',23,22,'Axial hold','Three openings'],
  kiln:['low',58,40,'Close held view','One glint'],
  switch:['low',47,49,'Locked','Binary stop'],
  spine:['medium',35,33,'Fixed margin','Return to rule'],
  negative:['low',62,29,'Locked','One reversal'],
  footnote:['medium',57,27,'Cropped detail','Recurring note anchor'],
  model:['medium',48,31,'Orthographic','Three slabs'],
  draft:['dense',67,18,'Plan view','Axis intersections'],
  court:['low',45,40,'Centred wide','One border'],
  section:['medium',52,35,'Side elevation','Parallel bands'],
  rim:['low',44,47,'Locked macro','Perimeter'],
  swatches:['medium',34,31,'Top down','Two equal specimens'],
  orbit:['medium',22,43,'Radial lock','Controls repeat on radius'],
  line:['dense',33,18,'Static full frame','Aligned slots'],
  cursor:['low',66,51,'Single field','Insertion point'],
  orbitlesson:['low',46,43,'Overhead','One measured radius'],
  sequence:['dense',27,22,'Locked triptych','Three panels'],
  pair:['medium',32,33,'Level','Single scale'],
  scenelet:['low',24,47,'Wide two shot','Ground line']
};
function look(family,key,title,composition,rhythm,avoid,fn,move=48){
  const [light,material,contrast]=lighting[family];
  const [density,heroWidthPercent,negativeSpacePercent,camera,motif]=layouts[key];
  const direction={density,heroWidthPercent,negativeSpacePercent,light,material,contrast,camera,motif,
    status:'Starting targets for production, not measurements of this schematic'};
  register('look',family,key,title,composition,'Original shapes and shaped live type',
    'Establish axis','Resolve focus',avoid,fn,{rhythm,move,direction});
}
look('editorial','folio','هامش العدد|Folio','Large numeral opposite a two-line note','Lead with the index, drop the rule, hold','No secondary hierarchy',
  ({label,p,rule,header,word,fade})=>{label('3',170,205,290,hot);rule(320,70,320,70+245*p,ink,5);fade(p,()=>{label(header,507,162,40);label(word,507,226,42,sage)})});
look('space','arcade','تتابع العقود|Arcade','Silhouette inside repeating archways','Stagger openings against a locked axis','Do not imply a built structure',
  ({box,dot,p,t})=>{box(0,0,720,408,ink);trio(i=>{const x=155+i*205,y=289-114*smooth(2*t-i*.42);dot(x,y,93,paper);box(x-93,y,186,240,paper)});dot(360,260,32+15*p)});
look('product','kiln','دفء الخامة|Kiln','Low shelf with a raking warm strip','Hold body while one band travels','Gloss band on matte cloth',
  ({plinth,clip,box,p})=>{box(0,300,720,108,tint);plinth();clip(256,191,208,91,()=>box(238+199*p,150,22,180,honey))});
look('digital','switch','نبض الخيار|Switchboard','Toggle track with a short side legend','Snap to state then hold','Choice needs more than two states',
  ({box,dot,p,label,L})=>{box(80,135,288,130,ink,65);dot(145+157*p,200,50,honey);label(p>.8?L('مفعّل','On'):L('متوقف','Off'),535,200,56)});

function scene(family,key,title,input,proof,layers,action,exit,guard,fallback,fn,cue='Silence'){
  register('scene',family,key,title,proof,input,layers,action,guard,fn,{proof,layers,action,exit,fallback,cue,
    timing:'30 fps · 0–48 action, 48–89 result hold',anchor:layers});
}
scene('opening','answer','الجواب أولًا|Answer first','Approved result','Show the final target before asking how','Target + question','Bring question alongside','Cut to process','No verified result','Open with question only',
  ({art,p,label,L,fade})=>{art(360-164*p);fade(p,()=>label(L('كيف؟','How?'),515,200,79))});
scene('product','lid','إغلاق الغطاء|Lid seat','Real hinge take','Gap closes at a fixed seam','Base + lid','Lower along guide','transition.hit','Do not assume filmed sync','Label geometric concept',
  ({box,p,plinth})=>{plinth();box(255,35+98*p,210,42,hot,7)},'Production click only at measured contact');
scene('ui','assign','إسناد الطلب|Assign','One ticket ID','Owner changes while ID persists','Two stations + ticket','Route to owner','Hold ID','No speed claim','Mark prototype',
  ({label,L,p,box,rtl})=>{const x=rtl?540-360*p:180+360*p;label(L('الوارد','Inbox'),rtl?540:180,105,40);label(L('الموظف','Agent'),rtl?180:540,105,40);box(x-115,152,230,96,ink,14);label('\u2066AX-204\u2069',x,200,48,paper)});
scene('space','context','علامة الموقع|Context pin','Licensed point with attribution','Pin locates an approximate point','Street cross + qualifier','Place one point','Static hold','Never infer a perimeter','Use an approximate district name',
  ({rule,pin,p,label,L})=>{rule(30,300,690,130,tint,28);rule(304,0,410,370,tint,20);pin(366,219-83*(1-p));label(L('موقع تقريبي','Approximate'),495,305,36)});
scene('explain','difference','الفارق|Common baseline','Comparable units','Two lengths share a zero','Zero rail + two bars','Mark the gap','Cut on difference','Do not change scale','List units separately',
  ({box,rule,p})=>{box(115,99,240,69,ink);box(115,205,440,69,sage);rule(115,70,115,310,ink);rule(355,133,355+200*p,133,hot,9)});
scene('end','one','فعل واحد|One action','Approved next action','Closure resolves to one destination','Action + margin','Frame the verb','Long hold','No unapproved URL','Hold result only',
  ({label,rule,p,L})=>{label(L('شوف التجربة','Try it'),360,188,62);rule(360-174*p,249,360+174*p,249,hot,6)});

// More studies share the same primitives.

// Family defaults are inherited into each complete record.
const sources={
  text:'Approved line, correct font and clear reading hold',ui:'Approved interaction states and target bounds',
  data:'Verified values in one unit on a shared domain',shape:'Editable vector paths and alpha mattes',
  product:'Cleared component views and a verified action axis',camera:'Framing handles and registered subjects',
  space:'Licensed projection or labelled schematic',depth:'Independent planes and a fixed light source',
  physics:'Tracked contact planes and measured travel',secondary:'Isolated accent outside the read area'
};
const heavy=['product','space','camera'];
function family(group,rows){
  for(const [key,title,purpose,from,to,reject,anchor,fn,extra] of rows){
    motion(group,key,title,purpose,sources[group],from,to,reject,fn,{
      anchor,weight:heavy.includes(group)?'heavy':['secondary','text'].includes(group)?'light':'neutral',...extra
    });
  }
}
family('text',[
 ['sill','كشف السطر|Sill reveal','Reveal a chapter after a pause','Behind sill','Full shaped line','Dense subtitles','Baseline y=219',
  ({p,clip,label,header,rule})=>{rule(145,244,575,244);clip(0,132,720,112*p,()=>label(header,360,200+28*(1-p),56))}],
 ['underline','تسطير|Underline','Pick the stressed noun','Unmarked','Whole noun underlined','A link could be implied','Baseline y=248',
  ({p,label,word,rule,rtl})=>{label(word);const x=rtl?473:247;rule(x,248,mix(x,720-x,p),248,hot,9)}],
 ['stack','طبقتا الحجة|Premise stack','Resolve cause above result','One line','Two-tier hierarchy','Result unverified','Centre column',
  ({p,label,header,word,fade})=>{label(header,360,200-65*p);fade(p,()=>label(word,360,282-24*p,58,hot))}],
 ['focus','عزل الكلمة|Isolate','Prioritize one intact term','Equal words','Subordinate context','Mandatory copy loses contrast','Central word',
  ({p,fade,label,L,word})=>{label(word);fade(1-.76*p,()=>{label(L('هنا','Here'),170,200,42);label(L('اليوم','Today'),550,200,42)})}],
 ['chapter','رقم الفصل|Chapter dock','Keep chapter identity through a handoff','Large index','Side index and heading','Single unstructured thought','Index margin',
  ({p,label,rtl,fade,header})=>{label('03',360+(rtl?225:-225)*p,200,152-95*p,hot);fade(2*p-1,()=>label(header))}],
 ['field','حقل التباين|Contrast field','Restore legibility over a changing field','Bare letters','Opaque backing','Changing the licensed artwork','Text rectangle',
  ({p,box,label,header,dot})=>{dot(170,155,138,tint);dot(560,198,105,honey);box(138,200-65*p,444,130*p,ink);label(header,360,200,52,p>.4?paper:ink)}],
 ['quote','نسبة القول|Source line','Attach a short source after reading','Quote','Credit below','Unapproved attribution','Credit rail',
  ({p,label,rule,L,fade})=>{label(L('«أول خطوة»','“First step”'));rule(105,267,105+p*510,267,sage);fade(p,()=>label(L('مقتطف تجريبي','Sample excerpt'),360,309,31))}],
 ['bracket','حصر الاستثناء|Bracket','Fence an exception without moving type','Open margin','Tight frame','Long disclosure','Symmetric brackets',
  ({p,label,L,path})=>{label(L('باستثناء','Except'));for(const s of [-1,1]){let x=360+s*(271-117*p);path([[x-s*32,139],[x,139],[x,261],[x-s*32,261]],hot,7)}}],
 ['correction','تصحيح|Correction','Retire a mistaken term openly','Draft','Marked draft + replacement','Sensitive or harmful old claim','Old word',
  ({p,label,L,rule,fade})=>{label(L('مسودة','Draft'),210,200,45);rule(125,225,125+170*p,225-50*p,hot,7);fade(p,()=>label(L('مراجعة','Review'),510,200,45))}],
 ['reserve','خانة المعرّف|ID slot','Preserve one mixed identifier while status changes','Pending','Ready','Status change unconfirmed','Fixed ID',
  ({p,label,L,box})=>{box(125,144,470,112,ink,16);label('\u2066AX-204\u2069',270,200,46,paper);label(p<.7?L('انتظار','Wait'):L('جاهز','Ready'),482,200,38,honey)}],
 ['gloss','شرح المصطلح|Gloss','Pair a technical term with its definition','Term','Joined labels','Translation uncertain','Centre divider',
  ({label,p,L,rule,fade})=>{label('PAN',188,200,59);rule(315,200,315+89*p,200,hot,5);fade(p,()=>label(L('التفات','Turn'),530,200,50))}],
 ['index','دليل القراءة|Reading guide','Move attention to the next line','First line active','Second line active','Concurrent speakers','Leading edge',
  ({label,p,header,word,box,rtl})=>{label(header,360,140);label(word,360,250);box(rtl?554:145,107+110*p,15,66,hot,7)}],
 ['hold','تثبيت الخاتمة|Holdout','Clear illustration for a final read','Flanked title','Title alone','Picture contains proof','Locked centre',
  ({label,p,art,word})=>{art(120-217*p,200,66);art(600+217*p,200,66);label(word)}],
 ['column','انتقال الهامش|Margin lock','Reserve a column for the subject','Centred phrase','Offset aligned caption','Text crossing into the subject','Outer third',
  ({p,rtl,label,word,art})=>{const s=rtl?1:-1;label(word,360+s*151*p,200);art(360-s*(469-297*p))}]
]);
family('ui',[
 ['transfer','نقل الطلب|Ticket transfer','Maintain identity across owners','Inbox','Agent assigned','Multiple unrelated IDs','Ticket AX-204',
  ({p,box,label,rtl,L,tick})=>{const x=rtl?556-392*p:164+392*p;box(48,140,624,120,tint,60);box(x-108,150,216,100,ink,50);label('\u2066AX-204\u2069',x,200,44,paper);label(p<1?L('الوارد','Inbox'):L('الموظف','Agent'),360,91,42);if(p===1)tick(360,304,sage)}],
 ['press','استجابة اللمس|Press','Acknowledge contact','Raised key','Released and checked','Asynchronous success pending','Contact y=213',
  ({p,box,tick})=>{box(246,166,228,100,ink,19);box(246,140+23*Math.sin(p*Math.PI),228,100,sage,19);if(p>.6)tick(360,197)},{move:9,cue:'Soft click at depression'}],
 ['drag','إفلات|Drag target','Show a valid drop','Loose chip','Target occupied','Invalid drop zone','Target x=540',
  ({p,ring,dot})=>{ring(540,229,60,p>.85?sage:tint,10);dot(155+385*p,229-88*Math.sin(Math.PI*p),44)}],
 ['sort','إعادة الترتيب|Reorder','Demonstrate priority change','Rank A B','Rank B A','Tied ranks','Two row centres',
  ({p,box,label})=>{for(const i of [0,1]){const x=360+(i?130:-130)*Math.sin(Math.PI*p),y=140+120*(i?1-p:p);box(x-114,y-42,228,84,i?sage:ink,9);label(i?'B':'A',x,y,47,paper)}}],
 ['drawer','لوحة التفاصيل|Inspector','Open row-specific context','One active row','Attached details','Selection unclear','Row edge x=310',
  ({p,box,dot,clip})=>{trio(i=>box(85,73+i*95,225,74,i===1?ink:tint,8));clip(310,48,330*p,289,()=>{box(310,48,330,289,sage);dot(387,120,34,honey);box(352,215,200,15,paper)})}],
 ['undo','استعادة|Undo','Reverse removal with location intact','Full list','Item returned','Irreversible deletion','Middle row',
  ({t,box,label,L})=>{const v=Math.sin(t*Math.PI);trio(i=>box(197+(i===1?540*v:0),72+i*82,326,64,i===1?hot:ink,9));if(v>.5)label(L('تراجع','Undo'),360,187,40)}],
 ['range','مقبض النطاق|Range select','Tighten both ends of a selection','Full range','Inner window','One-sided limit','Shared track',
  ({p,dot,rule})=>{rule(98,200,622,200,tint,15);rule(98+135*p,200,622-65*p,200,sage,15);dot(98+135*p,200,24);dot(622-65*p,200,24)}],
 ['expand','توسيع صف|Disclose','Explain hierarchy without losing the parent','Collapsed','Children push next row','Independent windows','Top row',
  ({p,box,clip})=>{box(170,55,380,60,ink);box(170,125+145*p,380,60,sage);clip(170,120,380,142*p,()=>trio(i=>box(222,129+i*46,295,28,tint)))}],
 ['check','حفظ|Commit','Mark success after validation','Pending ring','Acknowledgement','Pending server response','Ring',
  ({p,ring,tick})=>{ring(360,200,92,tint,14);ring(360,200,92,sage,14,p);if(p===1)tick(360,200,sage)}],
 ['filter','ترشيح|Filter','Reveal matches and close gaps','Five rows','Two matches','Hidden exceptions matter','First matching row',
  ({p,box,fade})=>{for(let i=0;i<5;i++){const keep=i%2;fade(keep?1:1-p,()=>box(148,58+58*i-58*p*Math.ceil(i/2),424,43,keep?ink:tint,8))}}],
 ['scroll','عنوان مثبّت|Sticky row','Keep context during navigation','Near top','Lower rows visible','Header masks target','Sticky title y=91',
  ({clip,p,box,label,header})=>{clip(134,132,452,188,()=>{for(let i=0;i<7;i++)box(135,140+67*i-213*p,450,49,i===4?hot:tint)});label(header,360,90,43)}]
]);
family('data',[
 ['fact','قيمة نهائية|Exact figure','Reveal an approved amount with no intermediate values','Backplate','Value with unit','Missing source','Central numeral',
  ({p,box,label,fade,L})=>{box(125,133,470,134,ink,10);fade(p,()=>label(L('\u20668,385.5\u2069 م²','8,385.5 m²'),360,200,55,paper))}],
 ['delta','قياس الفارق|Delta rail','Isolate the distance between values','Fixed endpoints','Spanned difference','Different baselines','Low endpoint',
  ({p,dot,rule,label})=>{rule(75,215,645,215);rule(225,215,225+245*p,215,hot,10);dot(225,215,14,ink);dot(470,215,14,ink);label('A',225,154);label('B',470,154)}],
 ['share','حصة|Share ring','Reveal a fraction of a known whole','Empty track','Three quarters','Unknown denominator','North tangent',
  ({p,ring,label})=>{ring(360,198,111,tint,28);ring(360,198,111,hot,28,p*.75);label('\u206675%\u2069')}],
 ['area','مساحة الدوائر|Area ratio','Encode a fourfold area difference','Unit circle','Second circle with double radius','Comparing diameters','Circle centres',
  ({p,dot,label})=>{dot(198,201,55,ink);dot(487,201,110*Math.sqrt(p));label('1',198,201,47,paper);if(p>.4)label('4',487,201,47,paper)}],
 ['partition','أجزاء الكل|Partition','Separate categories without changing sum','Single strip','Three segments','Overlapping groups','Outer edges',
  ({p,box})=>{box(91,145,538,110,ink);box(91,145,p*140,110,sage);box(629-201*p,145,201*p,110,hot)}],
 ['timeline','خط زمني|Intervals','Show event spacing','Baseline','Three uneven arrivals','Unknown periods','First date',
  ({p,rule,dot,label})=>{rule(108,214,612,214);[108,276,612].forEach((x,i)=>{if(x<=108+504*p){dot(x,214,18);label(['0','1','3'][i],x,149)}})}],
 ['tally','عدّ منفصل|Tally','Count discrete events explicitly','No objects','Five marks','Price or approximate quantity','Left origin',
  ({t,box,label})=>{const n=Math.floor(5*t);for(let i=0;i<n;i++)box(144+i*89,102,43,119,sage,20);label(String(n),360,292)}],
 ['threshold','اجتياز الحد|Threshold','Mark the first crossing','Trace below','Trace ends above','Threshold unverified','Fixed horizontal rule',
  ({p,rule,path,clip,dot})=>{rule(88,200,632,200,hot,5);clip(88,30,544*p,300,()=>{path([[88,293],[282,260],[516,80],[630,116]],ink,9);dot(360,200,15)})}],
 ['matrix','وحدات الحصة|Unit matrix','Count part-to-whole units','Four by three grid','Nine of twelve marked','Partial units rounded','Top cell',
  ({t,box})=>{for(let i=0;i<12;i++)box(177+94*(i%4),68+86*Math.floor(i/4),79,73,i<Math.floor(t*9)?sage:tint,6)}],
 ['scatter','تجميع|Cluster','Find a group without moving samples','All observations','One cluster circled','No supported grouping','Cluster centroid',
  ({p,dot,ring})=>{[[125,97],[233,282],[474,176],[524,145],[506,211],[440,223]].forEach(([x,y])=>dot(x,y,14,ink));ring(483,187,91,hot,6,p)}]
]);

family('shape',[
 ['aperture','قناع دائري|Aperture','Discover a centred subject','Closed iris','Full emblem','Outer evidence needs context','Pupil',
  ({layer,c,p,art})=>layer(()=>{c.beginPath();c.arc(360,200,124*p,0,tau);c.clip();art(360,200,124)})],
 ['venetian','شرائح|Louvers','Sample texture before the whole','Closed slats','Uninterrupted surface','Type under multiple masks','Slat centres',
  ({p,clip,art})=>{for(let i=0;i<6;i++)clip(222+46*i,40,46*p,298,()=>art(360,200,135))}],
 ['join','ضم القطع|Butt joint','Make a meeting edge explicit','Separated halves','Restored disc','Misregistered edges','Join x=360',
  ({clip,p,dot})=>{clip(0,0,360,368,()=>dot(360-158*(1-p),200,111,ink));clip(360,0,360,368,()=>dot(360+158*(1-p),200,111))}],
 ['trim','رسم المسار|Stroke trim','Trace the construction order','Origin','Outline','Unknown assembly sequence','Top-left point',
  ({c,path,t})=>{c.setLineDash([(540+2*Math.hypot(135,103))*t,900]);path([[225,300],[225,165],[360,62],[495,165],[495,300],[225,300]],sage,13)}],
 ['negative','فراغ سالب|Counterform','Find a void inside a mass','Solid block','Cutout','Void misstates a real feature','Centre of cutout',
  ({p,box,dot})=>{box(145,81,430,238,ink,30);dot(360,200,95*p,paper)}],
 ['crease','طية|Fold','Expose the underside of a sheet','Flat panel','Corner folded back','Direction fights light','Upper right corner',
  ({p,path})=>{const a=165*p;path([[183,61],[537-a,61],[537,61+a],[537,324],[183,324]],sage);path([[537-a,61],[537-a,61+a],[537,61+a]],honey)}],
 ['fan','مروحة|Fan out','Show a range of samples sharing a pivot','Stacked','Splayed','Samples need full visibility','Pin at base',
  ({p,orbit,box,dot})=>{trio(i=>orbit(360,301,(i-1)*p,()=>box(-49,-217,98,246,[ink,sage,hot][i],15)));dot(360,301,13,paper)}],
 ['keyhole','نافذة متحركة|Inspection slit','Inspect one small region at a time','First swatch','Last swatch','Simultaneous comparison','Moving centre',
  ({p,clip,art,box})=>{box(70,70,580,245,ink);clip(90+374*p,80,166,227,()=>trio(i=>art(175+186*i,194,76))) }],
 ['weave','نسج|Over under','Clarify crossing priority','Two rails','Thread passes over then under','No depth cue','Crossings',
  ({box,p})=>{box(220,71,76,249,sage);box(85,155,550*p,80,hot);box(430,71,76,249,ink)}],
 ['sector','فتح القوس|Sector','Open an angular field of view','Ray','Bounded cone','Coverage not established','Source at left',
  ({p,c,dot})=>{c.beginPath();c.moveTo(153,200);c.arc(153,200,420,-p*.35,p*.35);c.fillStyle=sage;c.fill();dot(153,200,19)}],
 ['contour','خطوط محيطية|Inset contours','Describe concentric depth','Outer contour','Nested insets','Survey contours without elevations','Common centre',
  ({t,ring})=>{for(let i=0;i<5;i++)ring(360,193,129-24*i,ink,8,clamp(4*t-i*.73))}]
]);
family('product',[
 ['cap','رفع الغطاء|Unseat cap','Reveal a removable top','Seated','Clear gap','Fixed assembly','Seam',
  ({p,box,plinth})=>{plinth();box(255,133-83*p,210,42,sage,8)}],
 ['dial','تدوير المؤشر|Detent','Demonstrate a calibrated dial','Minimum','Half turn','Unsupported calibration','Knob axis',
  ({p,dot,orbit,box})=>{dot(360,200,117,ink);orbit(360,200,Math.PI*(p-.5),()=>box(-7,-102,14,60,honey,6))}],
 ['hinge','مفصل|Hinge','Open in the image plane','Closed arm','Right angle','Out-of-plane turn needs geometry','Hinge centre',
  ({p,orbit,box,dot})=>{box(276,245,212,49,ink,8);orbit(300,269,-p*tau/4,()=>box(-24,-24,218,48,sage,8));dot(300,269,14,honey)}],
 ['sleeve','جراب|Sleeve','Reveal an insert','In sleeve','Half extracted','Confidential insert','Sleeve opening',
  ({p,box,dot})=>{box(148+189*p,117,260,162,tint);dot(335+189*p,198,45);box(127,93,304,209,ink,8)}],
 ['flex','مرونة|Flex','Show a controlled deflection','Straight beam','Return to neutral','No measured flexibility','Support points',
  ({t,c,dot})=>{dot(120,225,25,ink);dot(600,225,25,ink);c.beginPath();c.moveTo(120,193);c.quadraticCurveTo(360,193+135*Math.sin(Math.PI*t),600,193);c.lineWidth=18;c.strokeStyle=hot;c.stroke()}],
 ['explode','تفكيك|Exploded stack','Explain part order','Assembled','Components separated','Unverified internals','Middle layer',
  ({p,box})=>trio(i=>box(220+28*i,175+(i-1)*(52+55*p),280-56*i,50,[ink,sage,hot][i],8))],
 ['lock','التعشيق|Tab lock','Demonstrate insertion then lock','Free tab','Engaged','Fictional safety behavior','Track elbow',
  ({t,box})=>{box(296,72,120,239,tint);box(296,219,205,92,tint);box(308+83*smooth(t*2-1),76+155*smooth(t*2),96,68,hot,7)}],
 ['surface','تفصيل الخامة|Material lens','Show texture at a second scale','Whole body','Detail sample','Material missing','Detail window',
  ({p,box,rule,clip})=>{box(106,98,217,210,sage);rule(279,177,407,127,ink);clip(400,71,224*p,250,()=>{box(400,71,224,250,ink);for(let i=0;i<9;i++)rule(382,84+i*28,644,115+i*28,sage,12)})}],
 ['pour','منسوب|Fill level','Follow a visible fill line','Empty vessel','Partly full','Unverified capacity claim','Base',
  ({p,box,path})=>{box(250,298-167*p,220,167*p,sage);path([[250,74],[250,300],[470,300],[470,74]],ink,11)}],
 ['toggle','تبديل التشغيل|Power response','Connect a lever to an indicator','Off','Lamp lit','Unverified device state','Lever pivot',
  ({p,orbit,dot,box})=>{box(106,92,502,214,ink,32);dot(500,200,54,p>.7?honey:sage);orbit(230,226,p*1.2-.6,()=>{box(-10,-106,20,106,paper);dot(0,-106,23)})}]
]);
function colonnade({box,dot},project){
  for(let i=-3;i<4;i++){
    const [x,k]=project(155*i,2);box(x-31*k,88,62*k,182,tint);
  }
  const [x,k]=project(0,1);dot(x,201,77*k,hot);
  for(const i of [-1,1]){const [a,b]=project(222*i,.55);box(a-39*b,38,78*b,302,ink)}
}
family('camera',[
 ['truck','انتقال جانبي|Truck','Disclose depth through translation','Three aligned planes','Near columns cross faster','Unknown plane order','Optical axis',
  s=>colonnade(s,(x,z)=>[360+x+(34-68*s.p)/z,1])],
 ['dolly','تقدّم|Dolly','Expose depth on approach','Registered planes','Near objects grow more','No depth estimates','Hero centre',
  s=>colonnade(s,(x,z)=>{const k=z/(z-.04*s.p);return [360+x*k,k]})],
 ['zoom','تقريب بصري|Zoom','Tighten framing without parallax','Wide group','All planes grow equally','New angle needed','Lens centre',
  s=>colonnade(s,x=>[360+x*(1+.08*s.p),1+.08*s.p])],
 ['pan','التفات|Pan','Turn toward a second landmark','Left landmark','Right landmark','Insufficient side coverage','Lens nodal point',
  s=>colonnade(s,x=>{const a=Math.atan(x/650)+.22-.44*s.p;return [360+650*Math.tan(a),1/Math.cos(a)]})],
 ['pedestal','ارتفاع|Pedestal','Rise past a sill','Obscured base','More base exposed','Missing view below sill','Vertical axis',
  ({p,art,box})=>{art(360,159+43*p,112);box(0,181+139*p,720,220,ink)}],
 ['tilt','ميل رأسي|Tilt','Link foundation and crown','Base in view','Crown in view','No headroom','Elevation axis',
  ({p,box})=>{for(let i=0;i<7;i++){const a=(i-3)*.12-.27+.54*p;box(228,174+565*Math.tan(a),264,53/Math.cos(a),i===0?hot:ink)}}],
 ['pursuit','تتبّع|Pursuit','Hold a moving subject against its route','Subject enters','Camera catches up','Context must stay still','Moving target',
  ({p,box,dot})=>{for(let i=0;i<9;i++)box(i*143-416*p,244,47,55,tint);dot(121+239*smooth(p*2),199,44)}],
 ['reframe','إعادة تأطير|Reframe','Reveal a relationship by widening','Single target','Neighbour shown','No overscan','First target',
  ({p,art,dot})=>{art(360-166*p,200,129-42*p);dot(885-364*p,200,128-42*p,ink)}],
 ['crane','رفع قطري|Crane','See beyond a foreground wall','Low angle proxy','High and to side','Needs a real camera for unseen faces','Wall corner',
  ({p,box,art})=>{art(470-120*p,115+75*p);box(95-208*p,140+153*p,781,276,ink)}],
 ['lead','مساحة النظر|Lead room','Prepare a direction change','Subject approaching edge','Space ahead','Direction ambiguous','Forward vector',
  ({p,path,rule})=>{const x=540-337*p;rule(x-107,200,x,200,sage,16);path([[x,158],[x+75,200],[x,242]],hot)}]
]);
family('space',[
 ['route','مسار موثّق|Route trace','Connect known points','Start','Destination reached','Unlicensed or guessed path','Start point',
  ({p,c,path,dot})=>{dot(117,282,17);dot(595,92,17);c.setLineDash([668*p,720]);path([[117,282],[302,282],[302,92],[595,92]],sage,9)}],
 ['pin','منطقة تقريبية|Approximate pin','Suggest a district without boundaries','Broad context','Single qualified marker','Parcel area needed','Point',
  ({p,pin,fade,label,L,rule})=>{trio(i=>rule(115+i*180,40,242+i*180,285,tint,17));fade(p,()=>pin(360,206));label(L('تقريبي','Approximate'),360,303,36)}],
 ['level','فصل المستويات|Level offset','Compare floor plates','Paired slabs','Visible separation','Floors inferred from imagery','Vertical registration',
  ({p,path})=>{for(const i of [1,0]){const y=183+(i-.5)*(25+p*121);path([[160,y],[350,y-61],[560,y],[370,y+61]],i?ink:sage)}}],
 ['zone','تمييز النطاق|Zone fill','Locate an authoritative region','Plan lines','One highlighted zone','Point-only source','Drawing origin',
  ({p,box,path,rule,fade})=>{fade(p,()=>box(159,75,182,229,honey));path([[159,75],[561,75],[561,304],[159,304],[159,75]],ink,7);rule(341,75,341,304,ink,7);rule(341,180,561,180,ink,7)}],
 ['walk','عبور الفراغ|Doorway','Explain a connection','Approach','Across threshold','No verified opening','Door gap',
  ({p,rule,dot})=>{rule(360,42,360,147,ink,16);rule(360,245,360,339,ink,16);dot(130+460*p,196,30)}],
 ['buffer','نطاق الخدمة|Radius','Show radial extent on a fixed scale','Centre','Bounded radius','Do not imply travel time','Map origin',
  ({p,dot,ring,rule})=>{dot(360,195,13);ring(360,195,142*p,sage,6);rule(360,195,360+142*p,195,ink)}],
 ['section','مقطع|Section plane','Connect cut line and section','Outline','Section strokes','Inferred inside view','Section cut',
  ({p,box,rule,clip})=>{box(125,86,470,219,tint);clip(125,86,470*p,219,()=>{for(let i=0;i<19;i++)rule(-105+43*i,314,141+43*i,68,sage,9)});rule(125+470*p,45,125+470*p,330,hot,7)}],
 ['bearing','اتجاه|Bearing','Orient a route against north','North','Target bearing','Unverified orientation','Compass hub',
  ({p,label,orbit,path,ring})=>{ring(360,213,109);label('N',360,64,32);orbit(360,213,p*1.3,()=>path([[-17,44],[0,-91],[17,44]],hot))}]
]);

family('depth',[
 ['shadow','ظل التلامس|Contact shadow','Establish lift above a surface','Grounded','Suspended','Light direction unknown','Floor projection',
  ({p,c,box})=>{c.filter='blur('+(2+10*p)+'px)';box(215+33*p,268,300,26,tint,13);c.filter='none';box(205,159-93*p,300,113,ink,11)}],
 ['rim','ضوء الحافة|Rim','Separate an edge from the field','Dark form','Lit silhouette','Unmotivated light source','Outer tangent',
  ({p,box,dot})=>{box(0,0,720,372,ink);dot(360+12*p,197,117,honey);dot(360,197,117,sage)}],
 ['rack','تبادل البؤرة|Rack focus','Transfer attention across planes','Near sharp','Far sharp','Any copy on blurred plane','Two centres',
  ({p,c,art})=>{c.filter='blur('+(10*p)+'px)';art(219,210,121);c.filter='blur('+(10*(1-p))+'px)';art(521,160,76);c.filter='none'}],
 ['beam','شق الضوء|Light slit','Inspect a seam with light','Dark surface','Highlighted seam','Gloss falsely inferred','Seam axis',
  ({p,box,path})=>{box(0,0,720,370,ink);path([[183,0],[240,0],[445+118*p,370],[402-38*p,370]],honey);box(0,230,720,13,ink)}],
 ['cast','تغيّر الظل|Cast angle','Indicate light direction','Short shadow','Long diagonal','No daylight analysis','Base edge',
  ({p,path,box})=>{path([[251,268],[410,268],[475+165*p,202-99*p],[307+165*p,202-99*p]],tint);box(251,72,159,196,sage)}],
 ['haze','عمق جوي|Atmosphere','Separate receding silhouettes','Equal contrast','Far layer subdued','Safety visibility affected','Horizon',
  ({p,fade,path})=>trio(i=>fade(1-p*(2-i)*.36,()=>path([[76+134*i,326],[230+i*139,50+65*i],[458+122*i,326]],i===2?sage:ink)))],
 ['reflection','انعكاس|Reflection','Reveal a polished support plane','Flat ground','Short reflection','Material unsupported','Mirror line',
  ({p,dot,rule,fade})=>{dot(360,130,72);rule(92,207,628,207,ink);fade(p*.35,()=>dot(360,284,72))}],
 ['parallax','استقلال الطبقات|Multiplane','Read a moving foreground opening','Blocked detail','Clear centre','Depth order contradictory','Rear focal point',
  ({p,art,box})=>{art();box(293+245*p,52,121,277,ink);box(126+74*p,86,74,227,sage)}]
]);
family('physics',[
 ['pendulum','بندول|Pendulum','Demonstrate decreasing swing','Released','Vertical rest','Rigid rod fixed at both ends','Pivot',
  ({t,orbit,rule,dot})=>orbit(360,66,.88*Math.cos(2*tau*t)*(1-t)**2,()=>{rule(0,0,0,210,ink,8);dot(0,210,41)}),{curve:'Cosine with quadratic decay',move:68}],
 ['collision','نقل الدفع|Impulse','Show transfer at contact','One moving mass','Second departs','Masses not comparable','Contact x=360',
  ({t,dot})=>{dot(117+198*clamp(t*2),200,45,ink);dot(405+198*clamp(2*t-1),200,45)}, {curve:'Piecewise linear',cue:'Contact at midpoint'}],
 ['drop','سقوط|Drop','Tie acceleration to landing','Above ledge','Rest on ledge','Position follows another driver','Ledge y=301',
  ({t,dot,box})=>{box(148,301,424,33,ink);dot(360,78+175*t*t,48)},{curve:'Quadratic gravity',peak:1}],
 ['roll','تدحرج|Roll','Link travel and rim speed','At origin','One full turn','Wheel slipping','Ground tangent',
  ({p,orbit,rule,dot})=>{rule(80,263,640,263,ink,5);orbit(162+63*tau*p,200,tau*p,()=>{dot(0,0,63);dot(0,-39,14,paper)})}],
 ['compress','ضغط|Compression','Explain load deformation','Unloaded pad','Compressed under weight','Rigid body','Pad baseline',
  ({p,box})=>{box(252-63*p,167+64*p,216+126*p,140-64*p,sage,16);box(162,85+64*p,396,82,ink,10)}],
 ['lever','رافعة|Lever','Explain opposed motion','Left below','Right below','Unsupported torque claim','Fulcrum',
  ({p,path,orbit,box,dot})=>{path([[300,312],[360,196],[420,312]],tint);orbit(360,195,p*.8-.4,()=>{box(-224,-15,448,30,ink);dot(0,0,12,honey)})}]
]);
family('secondary',[
 ['echo','صدى|Echo','Confirm one input','Resting button','Ring fades out','Repeated false notifications','Button centre',
  ({p,dot,fade,ring})=>{dot(360,200,66);fade(1-p,()=>ring(360,200,69+78*p,hot,7))}],
 ['trail','أثر|Trail','Leave a short trajectory cue','Dot','Dot without trail','Path mistaken for telemetry','Rear offsets',
  ({t,dot})=>{trio(i=>dot(126+468*ease((t-.08*i)/.84),200,28-6*i,[ink,sage,tint][i]));dot(126+468*ease(t/.84),200,31,ink)},{curve:'Spatial with 8% offsets'}],
 ['lag','تأخر التابع|Follow through','Show an attached flexible tail','Rest','Settled after parent','Joint should be rigid','Attachment pivot',
  ({t,box,path})=>{const x=137+446*ease(t*1.4);box(x-53,83,106,105,ink,16);path([[x,188],[x,238],[137+446*ease((t-.23)/.77),296]],hot,17)},{curve:'Delayed endpoint'}],
 ['blink','ومضة حالة|Signal','Mark active status once','Dim LED','Dim LED','Essential status needs persistent label','Status light',
  ({t,dot,fade,box})=>{box(191,125,338,150,ink,14);dot(360,200,33,sage);fade(Math.sin(Math.PI*t),()=>dot(360,200,33,honey))},{curve:'Half sine'}],
 ['leader','خط الإشارة|Leader','Connect note to part','Bare part','Label connected','Label moves independently','Surface feature',
  ({p,art,rule,label,fade})=>{art(220,222);rule(273,173,273+154*p,173-63*p,ink);fade(p,()=>label('A',479,110))}],
 ['dust','ذرات|Specks','Show displaced particles','No dust','Particles clear','Hygiene or product claims','Surface',
  ({t,fade,dot,box})=>{box(120,272,480,33,ink);fade(Math.sin(Math.PI*t),()=>{for(let i=0;i<11;i++)dot(360+(i-5)*42*t,257-157*t*(1+.3*Math.sin(i)),5+i%4)})},{curve:'Linear scatter under sine envelope'}],
 ['progress','تقدّم الدرس|Lesson index','Update at chapter changes','First marker','Last marker','No confirmed stages','Lower rail',
  ({t,label,header,dot})=>{label(header);trio(i=>dot(282+i*78,296,14,i<=Math.floor(2*t)?hot:tint))},{curve:'Discrete chapter steps'}]
]);

transition('match','line','خط الأفق|Horizon','flat line becomes shelf','y=246','Still',0,'Camera roll differs',
  ({t,box,dot})=>{box(0,246,720,124,t<.5?sage:ink);if(t<.5)dot(360,146,67);else box(245,144,230,102,hot,10)});
transition('match','size','مقياس متطابق|Scale match','same bounding box','Centre','Still',0,'Size suggests false equivalence',
  ({t,box,dot})=>{if(t<.5)dot(360,200,105,ink);else box(255,95,210,210,sage)});
transition('match','look','اتجاه النظر|Eyeline','pointing line lands on reveal','Right third','Right',0,'Gaze target changes sides',
  ({t,art,path})=>{if(t<.5)path([[128,142],[486,200],[128,258]],ink);else art(502,200)});
transition('match','stride','حركة مستمرة|Stride','identical displacement per frame','Moving centre','Right',0,'Speed or screen direction flips',
  ({t,dot,box})=>{box(0,221,720,130,t<.5?tint:sage);dot(98+524*t,181,40,ink)});
transition('cover','irisclose','إغلاق العدسة|Iris occlusion','round aperture closes fully','Centre','In then out',12,'Subject outside aperture',
  ({c,box,t,art,plinth})=>{box(0,0,720,368,ink);c.beginPath();c.arc(360,200,420*Math.abs(2*t-1),0,tau);c.clip();box(0,0,720,368,paper);if(t<.5)art();else plinth()});
transition('cover','diagonal','كشف مائل|Diagonal wipe','diagonal edge carries next surface','Slope','Down-right',12,'Edge cuts through copy',
  ({art,p,path,c,label,word})=>{art();path([[0,0],[1130*p,0],[1130*p-400,368],[0,368]],ink);c.clip();label(word,360,200,52,paper)});
transition('cover','hatch','مصراعان|Split hatch','seam opens onto next view','Centre slit','Outward',9,'Subject too wide',
  ({art,p,box})=>{art();box(0,0,360*(1-p),372,ink);box(360+360*p,0,360,372,sage)});
transition('cover','stamp','بصمة|Imprint','print grows to fill','Ink centre','Radial outward',15,'Scale makes identity ambiguous',
  ({p,art,dot,fade,label,word})=>{art();dot(360,200,440*p,ink);fade(2*p-1,()=>label(word,360,200,64,paper))});
transition('camera','dive','داخل الفتحة|Dive','zoom through one hole','Aperture','In',15,'Missing detail resolution',
  ({p,box,dot,art})=>{box(0,0,720,372,ink);dot(360,200,39+390*p,paper);art(360,200,21+97*p)});
transition('camera','rise','تجاوز السقف|Rise past','horizontal slab spans two floors','Floor seam','Down',12,'Floor relationship unverified',
  ({p,box,art,plinth})=>{const y=421*p;box(0,y-39,720,38,ink);art(360,201+y);plinth(360,y-249)});
transition('camera','retreat','تراجع إلى السياق|Reveal context','target inside wider frame','Left third','Back',15,'No shared scale',
  ({p,box,art})=>{box(15+22*p,11+63*p,690-410*p,348-118*p,tint,11);art(360-181*p,186,134-58*p);art(970-441*p,186,94)});
transition('camera','corner','عبور الركن|Corner turn','wall edge continues into next elevation','Vertical corner','Left around bend',15,'Perspective mismatch',
  ({p,path})=>{const x=720*(1-p),d=Math.sin(Math.PI*p)*50;path([[0,100],[x,100-d],[x,291+d],[0,291]],ink);path([[x,100-d],[720,100],[720,291],[x,291+d]],sage)});
transition('state','commit','تأكيد|Commit state','pending control becomes receipt','Ring','Clockwise then stop',9,'No confirmed response',
  ({p,ring,tick,dot})=>{ring(360,200,88,ink,16,1-p);dot(360,200,p*77,sage);if(p>.75)tick(360,200)});
transition('state','collapse','العودة للقائمة|Back to row','detail reduces into first row','Top row','Up',12,'Return context missing',
  ({p,box,fade})=>{fade(p,()=>trio(i=>box(127,59+i*101,466,80,tint,13)));box(127,59,466,287-p*207,ink,13)});
transition('state','swap','تبديل الدور|Role exchange','satellite takes lead','Orbit pair','Clockwise',15,'Unrelated subjects',
  ({p,dot})=>{const x=139*Math.cos(p*Math.PI),y=74*Math.sin(p*Math.PI);dot(360-x,200-y,94-50*p,ink);dot(360+x,200+y,44+50*p)});
transition('state','fanout','من الإجمال للتفصيل|One to many','bundle opens to its members','Centre','Radial separation',12,'Items independent',
  ({p,box})=>trio(i=>box(290+(i-1)*183*p,83+i*23*(1-p),140,171,[ink,sage,hot][i],8)));
transition('action','tap','قطع الاستجابة|Tap cut','press becomes a confirmed state','Key','Down',0,'Server lag',
  ({t,box,tick,dot})=>{box(242,148,236,100,t<.5?ink:sage,50);if(t<.5)dot(360,46+274*t,29);else tick(360,200)});
transition('action','out','خروج|Exit cut','object leaves before next enters','Edge','Right',0,'Same subject should continue',
  ({t,dot,box})=>{if(t<.5)dot(360+889*t,200,73);else box(-164+893*(t-.5),127,153,146,ink)});
transition('action','snap','قطع على الإغلاق|Closure cut','two panels close on the downbeat','Centre seam','In',0,'Beat lacks a closing action',
  ({t,box,label,word})=>{if(t<.5){box(0,41,720*t,286,ink);box(720-720*t,41,720*t,286,sage)}else label(word)});
transition('action','lead','سبق الصوت|J-cut marker','new room tone precedes image','Incoming plate','Stationary',0,'No cleared incoming ambience',
  ({t,plinth,art,label,L})=>{if(t<.5)plinth();else art();if(t>=.25)label(L('إشارة صوت المكان','Room tone cue'),360,55,29)});
transition('layout','baseline','خط الكتابة|Baseline','rule becomes heading baseline','Lower third','Across',9,'No common baseline',
  ({p,rule,label,header,fade})=>{rule(0,254,720*p,254,ink,7);fade(p,()=>label(header))});
transition('layout','margin','استثمار الفراغ|Margin reveal','copy enters reserved negative space','Empty column','Into margin',12,'Subject crosses margin',
  ({p,art,label,fade,word})=>{art(178,200,121);fade(p,()=>label(word,529,200+28*(1-p)))});
transition('layout','index','رقم متكرر|Chapter bridge','chapter numeral stays across scenes','Index x=108','Stationary',0,'New chapter starts',
  ({t,label,art,plinth})=>{label('02',108,200,62);if(t<.5)art(448);else plinth(448)});
transition('layout','column','عمود متّصل|Column takeover','selected column becomes full stage','Right column','Left expansion',12,'Both columns still needed',
  ({p,box,label,word})=>{box(0,0,720,372,tint);box(410*(1-p),0,720,372,ink);label(word,565-205*p,200,44,paper)});

look('editorial','spine','محور رأسي|Spine','Right-hand rule aligns cascading notes','Two staggered reads','Long quotations',
  ({label,t,fade,rule,header,word})=>{rule(591,68,591,321,hot,11);fade(t*3,()=>label(header,377,135));fade(t*3-1,()=>label(word,439,244))});
look('editorial','negative','حبر معكوس|Reverse ink','Bold centred title between solid fields','One slow closing interval','Thin weights',
  ({label,p,box,header})=>{box(0,0,720,369,ink);box(0,0,720,112*p,honey);box(0,369-92*p,720,92*p,honey);label(header,360,199,73,paper)},69);
look('editorial','footnote','تعليق جانبي|Footnote','Oversized crop beside a cross reference','Image first, delayed note','Full subject required',
  ({p,art,label,fade,L,rule})=>{art(81,134,217);rule(262,250,262+178*p,250,ink);fade(p,()=>label(L('تفصيل','Detail'),537,250,46))});
look('space','model','نموذج ورقي|Paper relief','Diagonal slabs under hard upper light','Raise only the middle block','Existing property claim',
  ({p,path})=>trio(i=>{const x=199+i*157,y=202-(i===1?86*p:0);path([[x-72,y],[x+72,y],[x+72,288],[x-72,288]],sage);path([[x-72,y],[x-8,y-43],[x+136,y-43],[x+72,y]],i===1?hot:tint)}));
look('space','draft','إنشاء هندسي|Draft','Plan strokes and projecting axes','First the axes, then infill','Unverified dimensions',
  ({p,rule,box,fade})=>{trio(i=>rule(142+i*199,48,142+i*199,340));trio(i=>rule(74,76+i*106,624,76+i*106));fade(p,()=>box(142,76,199,106,sage))});
look('space','court','فناء|Courtyard','Central void framed by a heavy border','Single patient opening','Narrow subject',
  ({p,box,dot})=>{box(102,39,516,292,ink);box(230,68,260,234,paper);dot(360,185,87*p,sage)},78);
look('product','section','طبقات المادة|Material cut','Edge-on surface bands','Slow expansion from middle','Invented layers',
  ({p,box})=>{[ink,tint,hot,sage].forEach((k,i)=>box(117+(i-1.5)*49*p,81+i*57,491,50,k,8))});
look('product','rim','إضاءة محيطية|Edge key','Isolated outline on low key','Draw one glint then rest','Matte finish',
  ({p,ring,box,dot})=>{box(0,0,720,375,ink);dot(360,188,134,sage);ring(360,188,130,honey,9,.32*p)},64);
look('product','swatches','عينات سطحية|Swatches','Paired swatches with diagonal grain','Reveal texture after shape','Actual colour certification',
  ({box,clip,rule,p})=>{box(87,69,252,247,ink);box(377,69,252,247,sage);clip(377,69,252*p,247,()=>{for(let i=0;i<23;i++)rule(121+i*23,316,380+i*23,69,tint,5)})});
look('digital','orbit','حالة مركزية|Hub','Central state with sparse radial controls','Wake nodes sequentially','Linear process',
  ({t,ring,dot})=>{ring(360,192,121,tint,4);dot(360,192,65,ink);trio(i=>dot(360+121*Math.cos(tau*i/3),192+121*Math.sin(tau*i/3),19,t*3>i?hot:sage))});
look('digital','line','سجل حي|Ledger','Compact list with one open slot','Restructure locally','Large format detail',
  ({p,box})=>{trio(i=>box(111,63+66*i+(i===2?92*p:0),497,48,i===1?ink:tint,6));box(173,184,391,70*p,sage,4)});
look('digital','cursor','نقطة الإدخال|Prompt','Single query with insertion marker','Quiet dwell then response','Dense controls',
  ({p,label,L,fade,box})=>{label(L('بحث','Search'),360,151);box(493,115,6,68,hot);fade(p,()=>label('\u2066AX-204\u2069',360,242,41,sage))});
look('story','orbitlesson','درس الدائرة|Compass lesson','Expose a construction radius','Trace at constant speed','Decorative arcs without meaning',
  ({t,rule,ring,dot})=>{ring(360,197,131,ink,8,t);rule(360,197,360+131*Math.sin(t*tau),197-131*Math.cos(t*tau),hot,5);dot(360,197,12)},81);
look('story','sequence','تتابع|Panels','Three stages framed as a triptych','Hold each completed panel','One uninterrupted action',
  ({t,box,fade,dot})=>trio(i=>fade(4*t-i,()=>{box(67+i*201,76,182,229,ink);dot(158+i*201,239-46*i,37,honey)})));
look('story','pair','موازنة|Balance','Common ruler for an unequal pair','Measure only once','No shared unit',
  ({rule,box,p})=>{rule(88,295,632,295,ink,6);box(158,161,133,131,sage);box(398,292-223*p,133,223*p,hot)});
look('story','scenelet','خشبة مصغرة|Miniature stage','Two actors above a floor line','Meet, pause, signal','Real testimony required',
  ({p,dot,box,rule})=>{rule(70,269,650,269,ink,8);dot(117+176*p,213,56);box(494-107*p,137,95,128,sage,7)},72);

scene('opening','question','سؤال بصري|Which fits?','Two candidate profiles','One profile fits the opening','Slot + two parts','Move the matching part','Shape match','No false scale','Use abstract shapes',
  ({p,box,dot})=>{box(327,82,166,168,ink);box(366,120,88,89,paper);dot(174,166,54);box(123+243*p,256-136*p,88,89,honey)});
scene('opening','absence','القطعة الناقصة|Missing part','Assembly reference','One missing seat explains the need','Fixed slots + loose part','Fill the vacancy','Cut to hands','No assumed internals','Use a labelled outline',
  ({p,dot,ring})=>{trio(i=>ring(184+i*176,239,69,tint,9));dot(184,239,56,ink);dot(536,239,56,ink);dot(360,82+p*157,56)});
scene('opening','detail','من الجزء للكل|Detail first','Macro and wide','Feature belongs to the object','Seam + shell','Pull back on seam','Hold wide','Same model only','Single view with leader',
  ({p,box,rule})=>{box(35+158*p,42+41*p,650-316*p,294-105*p,ink,28);rule(35+158*p,161,685-158*p,161,honey,17-10*p)});
scene('opening','stakes','حدّ فاصل|On the edge','Documented threshold','One option falls outside tolerance','Three samples + limit','Expose outlier','Cut to reason','No invented danger','Omit threshold',
  ({p,rule,box})=>{trio(i=>box(144+i*154,290-[97,203,125][i],93,[97,203,125][i],ink));rule(98,144,98+524*p,144,hot,7)});
scene('opening','contrast','نتيجتان|Two outcomes','Comparable states','Same input splits to different results','Source + fork','Unfold the two branches','Parallel demonstration','No different baselines','Name conditions separately',
  ({p,rule,dot,box})=>{dot(138,200,47,ink);for(const s of [-1,1])rule(188,200,188+311*p,200+s*88*p,sage,10);dot(552,112,44);box(507,245,90,90,ink)});
scene('opening','time','علامة الوقت|Time cue','Two recorded events','Spacing explains delay','Time ruler + ticks','Hold cursor at second event','Cut on cue','No performance inference','Ordinal markers',
  ({p,rule,dot,label})=>{rule(96,219,624,219,ink);trio(i=>rule(97+i*263,191,97+i*263,247,ink,6));dot(97+526*p,219,23);label(p===1?'B':'A',97+526*p,126)});
scene('opening','loop','عودة السؤال|Circular prompt','Recurrent event','A cycle returns to its start','Ring + marker','Complete one circuit','Match first frame','No endless success promise','Two state stills',
  ({p,ring,dot,label,L})=>{ring(360,191,123,tint,12);dot(360+123*Math.sin(tau*p),191-123*Math.cos(tau*p),24);label(L('لماذا؟','Why?'),360,191,48)});

scene('product','light','تشغيل المصباح|Switch on','Switch and lamp take','A press lights the shade','Switch + separate shade','Close contact then illuminate','Hold shade','No output claims','Concept switch diagram',
  ({p,box,path,fade})=>{box(102,229,121,55,ink);box(126,196+27*p,72,36,sage);path([[380,53],[520,53],[591,167],[309,167]],ink);fade(3*p-2,()=>path([[320,167],[580,167],[646,296],[254,296]],honey))},'Switch on contact');
scene('product','unpack','كشف المحتوى|Unpack','Package and verified contents','Object emerges from envelope','Body inside folded shell','Lift then hold','Cut to object','No implied accessory','Show exterior',
  ({p,box,art,path})=>{art(360,242-132*p,78);path([[159,181],[360,228],[561,181],[561,314],[159,314]],ink)});
scene('product','join','ربط جزأين|Bayonet','Compatible part views','Tab seats before lock indicator','Socket + plug','Slide then confirm','Cut on seat','No unverified compatibility','Part inventory',
  ({p,box,tick})=>{box(414,96,165,193,ink);box(412,159,76,68,paper);box(97+217*p,122,100,141,sage);box(196+217*p,159,75,68,honey);if(p===1)tick(548,193)});
scene('product','grain','عينة الخامة|Grain sample','Macro of actual finish','A selected face shows grain','Body + coupon','Detach coupon for inspection','Static macro','No material claim from proxy','Name supplied finish',
  ({p,box,rule})=>{box(101,76,245,232,ink);box(173+242*p,120,141,141,sage);for(let i=0;i<6;i++)rule(184+242*p,131+20*i,303+242*p,145+20*i,paper,4)});
scene('product','size','قياس مشترك|Gauge','Approved reference object','Shared baseline anchors physical size','Object + gauge','Align to zero','Hold scale','No numeric size without source','Omit gauge',
  ({p,box,rule})=>{box(182,86,197,220,ink,11);rule(109,307,611,307,sage);for(let i=0;i<=5;i++)rule(464,306-i*44,464+57*p,306-i*44,hot,7)});
scene('product','bend','عودة الشكل|Recovery','Real load test','Specimen returns after load','Probe + elastic sample','Compress then remove','Hold recovery','No durability inference','Show rest shape',
  ({t,box})=>{const h=92*Math.sin(Math.PI*t);box(161-h*.5,154+h,398+h,160-h,sage,52);box(242,67+h,236,87,ink,10)});
scene('product','stack','قابلية التكديس|Nesting','Two matching profiles','Second rim aligns with first','Two bowls','Nest at same centre','Profile match','No inferred stack capacity','Side by side',
  ({p,path})=>{for(let i=0;i<2;i++){const y=i?58+95*p:207;path([[202,y],[518,y],[463,y+93],[257,y+93]],i?sage:ink)}});

scene('ui','compare','قارن الطلبين|Compare tickets','Two IDs and states','One state differs at matched scale','Fixed ID columns','Mark differing status','Hold pair','Do not merge IDs','Show prototype pair',
  ({label,L,p,fade,box})=>{[190,530].forEach((x,i)=>{label(i?'\u2066AX-205\u2069':'\u2066AX-204\u2069',x,131,44);fade(p,()=>{box(x-118,194,236,86,i?ink:sage,8);label(i?L('انتظار','Wait'):L('جاهز','Ready'),x,236,40,paper)})})});
scene('ui','filter','نتيجة البحث|Search result','Query and response','One matching ID survives','Query + results','Dim other matches','Open result','No live-data claim','Prototype list',
  ({p,fade,label,box})=>{label('\u2066204\u2069',360,73,43,hot);trio(i=>fade(i===1?1:1-p,()=>{box(139,116+72*i,442,61,i===1?ink:tint,8);label('\u2066AX-'+(203+i)+'\u2069',360,146+72*i,38,i===1?paper:ink)}))});
scene('ui','error','تصحيح خانة|Recover','Validation states','Field changes before acknowledgment','Input + validation','Repair missing suffix','Return to task','No private data','Synthetic entry',
  ({p,box,label,tick})=>{box(104,129,512,128,p<.7?hot:ink,12);label(p<.7?'\u2066AX-\u2069':'\u2066AX-204\u2069',325,193,50,paper);if(p===1)tick(557,193,honey)});
scene('ui','review','مراجعة قبل الإرسال|Review gate','Draft and review states','Submit appears after review','Review row + action','Reveal action after inspection','Pause for decision','Never imply submission','Keep draft',
  ({p,label,L,box,fade})=>{label(L('راجع الطلب','Review'),360,131);fade(p,()=>{box(221,205,278,92,ink,46);label(L('إرسال','Submit'),360,251,42,paper)})});
scene('ui','attach','إرفاق مستند|Attach','Attachment action','File moves under the same ID','Parent + loose file','Dock file below ID','Hold receipt','No upload success without evidence','Local attachment demo',
  ({p,label,box,rule})=>{box(296,62,297,249,tint,8);label('\u2066AX-204\u2069',445,123,41);const x=116+273*p;box(x,162,110,124,ink,8);trio(i=>rule(x+23,190+i*26,x+87,190+i*26,paper,7))});
scene('ui','undo','إلغاء الإجراء|Cancel action','Reversible control','Previous state is restored','Boolean + action','Change then undo','Hold original','No destructive writes','Use local mock',
  ({t,box,dot,label,L})=>{box(219,91,282,122,ink,61);dot(280+160*Math.sin(t*Math.PI),152,47,honey);label(t>.5?L('تراجع','Undo'):L('تفعيل','Enable'),360,278,41)});
scene('ui','steps','مرحلة جديدة|Advance','Verified stage sequence','Only one new step becomes active','Progress rail + labels','Advance after completion','Continue with next stage','No completion claim','Ordinal labels only',
  ({p,rule,dot,label})=>{rule(182,197,538,197,tint,13);rule(182,197,182+p*178,197,sage,13);trio(i=>{dot(182+i*178,197,53,i<=p?sage:ink);label(String(i+1),182+i*178,197,43,paper)})});

scene('space','path','من الباب للداخل|Entry path','Verified circulation','Two turns connect doorway to room','Plan + path','Pass the threshold','Cut to interior','Do not infer access','Show entrance alone',
  ({p,box,rule,dot})=>{box(168,63,379,255,tint);rule(310,63,310,188,ink,11);rule(310,270,310,318,ink,11);dot(91+362*clamp(p*1.5),225-110*clamp(p*3-2),20)});
scene('space','floor','اختيار الدور|Pick a level','Building section','One level connects to side key','Registered floors + legend','Separate selected slice','Cut to drawing','No implied permits','Plain supplied number',
  ({p,box,label})=>{trio(i=>box(138+(i===1?116*p:0),70+i*86,256,73,i===1?hot:ink));label('B',576,192,54)});
scene('space','area','رقم المساحة|Area alone','Verified area and unit','Value appears without invented boundary','Area heading + baseline','Reveal exact quantity','Hold unit','No polygon from approximate point','Omit number',
  ({p,label,L,fade,rule})=>{label(L('المساحة','Area'),360,116,42);rule(161,171,559,171);fade(p,()=>label(L('\u2066600\u2069 م²','600 m²'),360,244,65))});
scene('space','mass','مقترح كتلي|Concept mass','Approved mass study','Volume is clearly conceptual','Site line + labelled concept','Raise flat elevation proxy','Hold disclosure','No floor claims','Label proposal in type',
  ({p,box,rule,label,L})=>{box(216,277-147*p,288,147*p,sage);rule(93,277,627,277,ink,8);label(L('تصوّر مبدئي','Concept'),360,77,42)});
scene('space','daylight','فتحة وضوء|Daylight sketch','Documented opening','Beam follows the opening','Wall + schematic light','Expose beam extent','Hold diagram','No hours inferred','Show opening only',
  ({p,box,path})=>{box(183,56,29,77,ink);box(183,206,29,112,ink);path([[212,133],[212,206],[212+280*p,316],[212+383*p,316]],honey)});
scene('space','option','بديلان للمخطط|Plan options','Two aligned plans','Only partition position changes','Common envelope + movable line','Compare at fixed scale','Cut to option name','No implied approval','Side by side labels',
  ({p,box,rule,label})=>{box(131,69,458,245,tint);rule(252+215*p,69,252+215*p,314,ink,13);label(p<.5?'A':'B',188,189)});

scene('explain','ratio','الحصة من الكل|Fraction','Part and whole','Three units highlighted within four','Unit row + fraction','Group the numerator','Hold denominator','No rounded partial units','Show exact fraction',
  ({p,box,label})=>{for(let i=0;i<4;i++)box(148+i*108,84,94,108,i<Math.floor(3*p)?sage:tint);label('\u20663 / 4\u2069',360,265,54)});
scene('explain','cause','سبب ونتيجة|Trigger','Verified causal sequence','First contact starts second action','Trigger + response','Move then open','Cut on response','Association alone insufficient','Show sequence only',
  ({p,dot,box})=>{dot(110+200*clamp(p*2),200,42);box(352,77,40,246,ink);box(412,200-93*clamp(p*2-1),151,186*clamp(p*2-1),sage)});
scene('explain','order','ترتيب الخطوات|Dependency','Three dependent steps','Last step needs first two','Stepped ledges','Cross levels in order','Hold destination','No enforced order in parallel tasks','Use list',
  ({t,box,dot})=>{trio(i=>box(106+171*i,279-i*74,160,32,ink));const k=Math.floor(2*t+.5);dot(186+171*k,246-k*74,31)});
scene('explain','exception','حالة خاصة|Exception','A rule and an exception','Distinct outline remains outside group','Shared field + outlier','Fence the group','Pause','No false classification','Separate verbal qualifier',
  ({p,box,dot})=>{box(86,93,382*p,209,tint,14);trio(i=>dot(156+i*121,198,47,ink));box(521,151,94,94,hot)});
scene('explain','scale','نفس المقياس|Scale audit','Same two shapes','A common grid exposes the relation','Pair + common grid','Introduce ruler','Hold pair','No mismatched lens','Use values directly',
  ({p,dot,fade,rule})=>{dot(212,201,94);dot(497,248,47,sage);fade(p,()=>{for(let i=0;i<5;i++)rule(85,295-i*47,635,295-i*47,ink,3)})});
scene('explain','layers','تركيب|Build up','Layer sequence','Individual layers form a whole','Three aligned slices','Close gaps in order','Cut on completed form','Missing assembly evidence','Keep exploded diagram',
  ({p,box})=>{trio(i=>box(233+(i-1)*154*(1-p),101+i*62,254,62,[ink,sage,hot][i]))});

// A speaker is represented only by a reserved frame, never synthetic testimony.
function withSpeaker(detail){
  return s=>{
    const {box,label,L}=s;
    box(29,38,232,291,tint,116);
    label(L('المتحدث','Speaker'),145,189,36);
    detail(s);
  };
}
scene('speaker','quote','اقتباس المتحدث|Exact quote','Approved quote','One intact phrase repeats the claim','Speaker reserve + quote','Drop citation beside speaker','Return to face','No invented speech','Keep clean take',
  withSpeaker(({p,label,fade,L})=>fade(p,()=>label(L('«الخطوة الأولى»','“Step one”'),481,196,45))));
scene('speaker','number','رقم الحجة|Figure','Approved statistic','A unit stays next to the value','Speaker reserve + figure','Reveal number once','Hold figure','No counter through prices','Keep claim verbal',
  withSpeaker(({p,label,rule})=>{label('\u206675%\u2069',481,180,79);rule(353,241,353+256*p,241,hot,8)}));
scene('speaker','gesture','اتجاه اليد|Gesture','Tracked hand path','Graphic follows pointing cue','Speaker reserve + target','Extend a leader','Cut to target','Never cover hands','Side label only',
  withSpeaker(({p,rule,art})=>{rule(251,247,251+229*p,247-74*p,ink,6);art(550,149,73)}));
scene('speaker','aside','هامش التحذير|Qualification','Mandatory qualification','The caveat interrupts rhythm','Speaker reserve + caution','Hard pause on caveat','Long hold','Do not abbreviate','Full frame text',
  withSpeaker(({t,label,box,L})=>{if(t>=.35){box(304,132,359,129,honey,7);label(L('تنبيه','Caution'),483,196,49)}}));
scene('speaker','cutaway','فاصل الدليل|Proof insert','Registered evidence view','Full view replaces speaker for detail','Speaker reserve + proof','Expand evidence over host','Cut back to voice','No emotional beat covered','Retain host',
  withSpeaker(({p,box,art})=>{box(295-295*p,0,425+295*p,365,paper);art(516-156*p,195,76+66*p)}));
scene('speaker','chapter','عودة الفصل|Chapter return','Section cues','Section index returns alongside speaker','Speaker reserve + index','Index replaces previous chapter','Match index','Avoid persistent clutter','Title at break only',
  withSpeaker(({p,label,ring})=>{ring(480,189,111,sage,12,p);label(p===1?'02':'01',480,189,74)}));

scene('end','reprise','استعادة البداية|Reprise','Original hero','Opening motif resolves to action','Hero + final verb','Reduce motif for next step','Hold','No extra requests','Hero only',
  ({p,art,fade,label,L})=>{art(360,187-61*p,112-52*p);fade(p,()=>label(L('جرّب الآن','Try it'),360,265,53))});
scene('end','receipt','إيصال|Receipt','Confirmed ID and state','The original ID remains at closure','Ticket + check','Mark completion','Hold ID','No assigned state without proof','Hold last verified state',
  ({p,label,box,tick})=>{box(125,108,470,177,ink,16);label('\u2066AX-204\u2069',295,197,55,paper);box(447,143,108,108*p,sage,12);if(p===1)tick(501,197)} );
scene('end','channel','قناة التواصل|Contact lane','Approved channel','Single action points to a fixed channel','Verb + reserved channel','Uncover destination','Static contact hold','No invented address','Omit destination',
  ({p,label,L,fade})=>{label(L('اطلب التفاصيل','Request details'),360,122,49);fade(p,()=>label(L('قناة تجريبية','Demo channel'),360,246,41,sage))});
scene('end','return','صلة البداية|Return loop','First and last frames','Same shape restores opening','Shape + loop rail','Meet beginning precisely','Match cut','CTA must remain readable','Static close',
  ({p,art,rule})=>{rule(103,291,617,291,ink,6);art(576-432*p,196,92)});
scene('end','silence','وقفة صامتة|Quiet end','Approved final line','Still message outlasts the final accent','Line + margin marks','Retire accent only','Hold to black','Do not fade legal copy','Longer hold',
  ({p,label,L,fade,dot})=>{label(L('انتهت التجربة','Demo complete'));fade(1-p,()=>trio(i=>dot(310+i*50,285,12)))});
const api={entries,draw,ease,overlap,rebound,launch,wiggle,contour};
if(typeof module!=='undefined')module.exports=api;
if(typeof window!=='undefined')window.MotionAtlas=api;
})();
