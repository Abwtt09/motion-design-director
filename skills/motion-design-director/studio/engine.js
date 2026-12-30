/* Closed, synchronous drawing vocabulary. Imported plans are data only. */
(() => {
  'use strict';
  const clamp = v => Math.max(0,Math.min(v,1));
  const sample = (x,a,b) => a===b ? Number(x>=b) : clamp((x-a)/(b-a));
  const blend = (x,y,t) => x+(y-x)*t;
  const ease = (v,x1=.16,y1=1,x2=.3,y2=1) => {
    if (v<=0 || v>=1) return clamp(v);
    const curve=(t,a,b)=>3*(1-t)**2*t*a+3*(1-t)*t*t*b+t**3;
    let a=0,b=1;
    for(let i=0;i<20;i++) { const t=(a+b)/2; if(curve(t,x1,x2)<v)a=t;else b=t; }
    return curve((a+b)/2,y1,y2);
  };
  const sweep = v=>ease(v,.65,0,.35,1);
  const layouts='mail question route desk ledger orbit receipt seal puck section focus pair steps pin price detail action'.split(' ');
  const int = Number.isSafeInteger;
  function ok(test,why){ if(!test) throw Error(why); }
  function ids(rows,key){
    ok(Array.isArray(rows),key);
    const seen=new Map();
    for(const row of rows){
      const id=row[key];
      ok(typeof id==='string' && /^[A-Za-z0-9._-]{1,96}$/.test(id)&& !seen.has(id),'ID مكرر أو غير صالح · '+id);
      seen.set(id,row);
    }
    return seen;
  }
  const effects = Object.freeze({
    'synth:contact': ['settle',.24,'damped impact'],
    'synth:click': ['settle',.05,'short dry switch'],
    'synth:paper': ['settle',.16,'paper friction'],
    'synth:air': ['start',.28,'single air pass']
  });
  function eventFrame(s,c) {
    return c.eventId==='start' ? s.motion.startFrame : s.motion.settleFrame;
  }
  function checkAudio(row) {
    ok(!Object.keys(row).some(k=>/^(bgm|music|soundtrack|musictracks)$/i.test(k)),
      'احذف مسارات الموسيقى · Remove music tracks, including muted tracks');
  }
  function validate(p){
    checkAudio(p);
    for(const asset of p.assets) {
      checkAudio(asset);
      ok(![asset.type,asset.kind,asset.bus].some(k=>/^(bgm|music|soundtrack)$/i.test(k)), 'Remove music assets');
    }
    ok(p.schemaVersion===1 && typeof p.projectId==='string' && p.projectId && p.projectId===p.brand.projectId &&
       int(p.revision)&&p.revision>0,'إصدار أو مشروع مختلف · Project/version');
    ok([p.width,p.height,p.durationFrames,p.fps.num,p.fps.den].every(n=>int(n)&&n>0) &&
       Math.max(p.width,p.height)<=8192 && p.fps.num>=p.fps.den && p.fps.num<=240*p.fps.den,'مقاس أو معدل غير صالح · Clock');
    ok(['ar','en'].includes(p.language)&&['story','ui','product'].includes(p.kind)&&typeof p.title==='string','Language / template');
    ok(['Arial','Dubai','Tahoma','Segoe UI'].includes(p.design.font),'اختر خطًا يدعم العربية · Font');
    ok(['ink','accent','paper'].every(k=>/^#[0-9a-f]{6}$/i.test(p.design[k])),'Palette');
    const a=ids(p.assets,'id'),facts=ids(p.facts,'id'),cues=ids(p.cues,'cueId'),beats=ids(p.scenes,'beatId');
    ids(p.scenes.flatMap(s=>s.options),'id');
    for (const r of p.assets) ok(['generated','missing','linked'].includes(r.status) &&
        (r.status!=='linked'||(typeof r.path==='string' && !/\\|:|^\/|(?:^|\/)\.\.(?:\/|$)/.test(r.path))), 'Asset '+r.id);
    for (const r of p.facts) ok(r.source&&['verified','illustrative','unresolved'].includes(r.status)&&
      ['string','number'].includes(typeof r.value),'Fact '+r.id);
    let end=0;
    const used=new Set();
    for (const [id,s] of beats) {
      checkAudio(s);
      const problem=why=>id+' · '+why;
      const r=s.range,m=s.motion,t=s.timing;
      ok([r.inFrame,r.outFrameExclusive,m.startFrame,m.settleFrame,m.holdUntilExclusive,t.stressFrame].every(int) &&
        end===r.inFrame && end<=m.startFrame && m.startFrame<=m.settleFrame && m.settleFrame<m.holdUntilExclusive &&
        m.holdUntilExclusive<=r.outFrameExclusive && end<=t.stressFrame && t.stressFrame<r.outFrameExclusive &&
        ['authored','estimated','recorded'].includes(t.source) && Number.isFinite(m.zoom)&&m.zoom>=0&&m.zoom<=.08,problem('راجع التوقيت · Timing'));
      end=r.outFrameExclusive;
      ok(['visual','timing','copy'].every(k=>typeof s.locked[k]==='boolean'),problem('قفل غير صالح · Lock'));
      ok(['script','notes','keyword','anchor','intent','proof','shotId'].every(k=>typeof s[k]==='string') &&
        s.script.trim() && s.shotId, problem('راجع النص · Copy'));
      const choice=s.options.find(o=>o.id===s.selectedOptionId);
      ok(choice && s.options.length<=4,problem('اختر بديلاً · Selection'));
      for(const o of s.options) ok(layouts.includes(o.layout)&&typeof o.reason==='string'&&typeof o.label==='string'&&
        o.assetIds.every(k=>a.has(k))&&o.factIds.every(k=>facts.has(k)),problem('Option or reference'));
      for(const x of [choice,s]){
        ok(x.assetIds.every(k=>a.has(k)&&a.get(k).status!=='missing'),problem('أعد ربط الأصل · Missing asset'));
        ok(x.factIds.every(k=>facts.has(k)&&facts.get(k).status!=='unresolved'),problem('وثّق الدليل · Fact'));
      }
      for (const key of s.cueIds){
        const c=cues.get(key);
        ok(c && c.bus==='fx' && typeof c.source==='string' && Object.hasOwn(effects,c.source),
          problem('استخدم مؤثرًا محليًا فقط · Use an approved FX cue'));
        checkAudio(c);
        const samples=f=>Math.round(f*48000*p.fps.den/p.fps.num);
        ok(!used.has(key)&&c.beatId===id&&c.eventFrame===eventFrame(s,c)&&c.eventId===effects[c.source][0]&&
          [c.license,c.attribution,c.handoff,c.envelope,c.ducking,c.review].every(Boolean)&&
          [c.gain,c.trim,c.transientOffset,c.tail].every(Number.isFinite)&&c.gain>=-60&&c.gain<=0&&
          c.trim>=0&&c.transientOffset>=c.trim&&c.tail<=10&&Math.round(c.tail*48000)>0&&
          samples(c.eventFrame)+Math.round(c.tail*48000)<=samples(p.durationFrames),
          problem('راجع توقيت المؤثر ومدته · Check cue and tail'));
        used.add(key);
      }
    }
    ok(used.size===cues.size&&end===p.durationFrames,'راجع مدة المشروع · Duration');
    return p;
  }
  function retime(plan,id,length){
    const p=structuredClone(validate(plan)),s=p.scenes.find(r=>r.beatId===id);
    ok(s&&int(length)&&length>0,id+' · مدة غير صالحة / length');
    const a=s.range.inFrame,d=s.range.outFrameExclusive-a,delta=length-d;
    if(!delta) return p;
    for(const r of p.scenes){
      if(r.range.inFrame<a) continue;
      ok(!r.locked.timing && r.timing.source!=='recorded',r.beatId+' · وقت مقفول أو مسجل. ثبّت المدة / Timing locked');
      const move=v=>r===s?a+Math.round((v-a)*length/d):v+delta;
      for(const k of ['inFrame','outFrameExclusive'])r.range[k]=move(r.range[k]);
      for(const k of ['startFrame','settleFrame','holdUntilExclusive'])r.motion[k]=move(r.motion[k]);
      r.timing.stressFrame=move(r.timing.stressFrame);
      for(const c of p.cues)if(c.beatId===r.beatId)c.eventFrame=eventFrame(r,c);
    }
    p.durationFrames+=delta;
    return validate(p);
  }
  function state(p,f,oid){
    const frame=Math.max(0,Math.min(Math.round(f),p.durationFrames-1));
    const scene=p.scenes.find(s=>s.range.inFrame<=frame&&frame<s.range.outFrameExclusive);
    const option=scene.options.find(o=>o.id===(oid||scene.selectedOptionId));
    if(!option)throw Error('Unknown option '+oid);
    const {layout}=option,local=frame-scene.range.inFrame,m=scene.motion;
    const progress=sample(frame,m.startFrame,m.settleFrame);
    const u=sweep(progress),changed=frame>=m.settleFrame;
    const value=id=>String(p.facts.find(x=>x.id===id)?.value??'');
    const ticket=value('ticket');
    let heroX=510, heroY=895, headline=scene.script;
    if(scene.intent==='arrival')heroY=blend(1016,895,ease(progress));
    if(scene.intent==='assignment'){
      if(layout==='route'){heroX=510+160*Math.sin(Math.PI*u);heroY=blend(895,1090,u);}
      if(layout==='desk'){heroY=895+174*u;}
      if(layout==='orbit'){heroY=895+90*Math.sin(Math.PI*u);}
    }
    if(scene.intent==='result'){heroY=965;}
    return {scene,layout,frame,local,progress,changed,ticket,headline,heroX,heroY,result:value('result')};
  }

  function draw(canvas,p,frame,oid){
    const st=state(p,frame,oid);
    const c=canvas.getContext('2d'), W=canvas.width,H=canvas.height;
    const {ink,paper,accent,font}=p.design;
    const {scene:s,layout:L,progress:t,changed,local,ticket}=st;
    const v=ease(t),u=sweep(t),m=s.motion;
    const sq=p.width/p.height>.8,wide=p.width/p.height>1.3;
    const sx=wide?1920:1080,sy=sq?1080:1920;
    const rgba=(hex,a)=>hex+Math.round(255*clamp(a)).toString(16).padStart(2,'0');
    const white='#ffffff',mint='#B9F3CB';
    function group(x,y,scale,opacity,fn){
      c.save(); c.translate(x,y); c.scale(scale,scale); c.globalAlpha*=clamp(opacity); fn(); c.restore();
    }
    function rect(x,y,w,h,r,fill){
      c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    }
    function ellipse(x,y,w,h,fill){
      c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
    }
    function path(d,color,width=0,dash=[]){
      const q=new Path2D(d);
      if(width){c.lineWidth=width;c.lineCap=c.lineJoin='round';c.setLineDash(dash);c.strokeStyle=color;c.stroke(q);c.setLineDash([]);}
      else{c.fillStyle=color;c.fill(q);}
    }
    function txt(text,x,y,size,col=ink,weight=700,align='center',face=font){
      c.font=weight+' '+size+'px "'+face+'", Arial, sans-serif';
      c.fillStyle=col;c.direction=/[\u0600-\u06ff]/.test(text)?'rtl':'ltr';
      c.textAlign=align;c.textBaseline='middle';c.fillText(String(text).replace(/[0-9]+(?:[,.][0-9]+)*%/g, token=>'\u2066'+token+'\u2069'),x,y);
    }
    function lines(text,x,y,size,max,col){
      c.font='700 '+size+'px "'+font+'",Arial';
      const rows=[''];
      for (const word of text.split(/\s+/u)){
        const next=(rows.at(-1)+' '+word).trim();
        if(c.measureText(next).width>max&&rows.at(-1))rows.push(word);
        else rows[rows.length-1]=next;
      }
      rows.forEach((r,i)=>txt(r,x,y+(i-(rows.length-1)/2)*size*1.17,size,col));
      return rows;
    }
    function tick(x,y,k,col){group(x,y,k,1,()=>path('M-29 0 L-7 21 L32 -23',col,12));}
    function person(x,y,k,bg,fg){
      ellipse(x,y,54*k,54*k,bg);
      ellipse(x,y-13*k,15*k,15*k,fg);
      group(x,y,k,1,()=>path('M-27 22 Q-24 2 0 2 Q24 2 27 22 Z',fg));
    }
    function slip(x,y,k,done){
      group(x,y,k,1,()=>{
        c.save();c.shadowColor=rgba(ink,.17);c.shadowBlur=40*W/sx;c.shadowOffsetY=16*H/sy;
        rect(-289,-111,578,222,34,white);c.restore();
        rect(135,-111,154,222,34,done?mint:accent);
        rect(135,-111,50,222,0,done?mint:accent);
        if(done)tick(211,0,1.25,ink);
        else path('M181 -27 H241 V26 H181Z M181 -24 L211 2 241 -24',white,7);
        path('M112 -92 V92',rgba(ink,.18),3,[10,13]);
        txt(ticket,-86,-24,72,ink,700,'center','Arial');
        txt(done?'تم الإسناد':'في الوارد',-86,53,44,done?ink:accent);
      });
    }
    function gradient(a,b,stops,y=false) {
      const g=y?c.createLinearGradient(0,a,0,b):c.createLinearGradient(a,0,b,0);
      for(const [at,color] of stops) g.addColorStop(at,color);
      return g;
    }
    function puck(){
      // Orthographic construction. Both contact ellipses share the same centre and radii.
      const gap=295*(1-(t*t*(1.3-.3*t)));
      const y=977-gap;
      function body(mid,height,r,h,paint,top){
        rect(510-r,mid,r*2,height,0,paint);
        ellipse(510,mid+height,r,h,paint);ellipse(510,mid,r,h,top);
      }
      const dark=gradient(187,833,[[0,'#231F20'],[.28,'#514A43'],[.58,'#302D2C'],[.93,'#151A1B'],[1,'#373531']]);
      const metal=gradient(193,827,[[0,'#B78E6D'],[.21,'#F6E4C7'],[.48,'#B09274'],[.85,'#715C4B'],[1,'#C9AA83']]);
      const paint=gradient(185,835,[[0,'#C34722'],[.24,'#FF8453'],[.52,accent],[.88,'#8E2916'],[1,'#BB4324']]);
      const cam=1.025+.05*sweep(sample(st.frame,0,m.settleFrame-15))-.065*sweep(sample(st.frame,m.settleFrame+16,m.settleFrame+66));
      group(510,1015,L==='section'?1.17:cam,1,()=>{
        c.translate(-510,-1015);
        c.save();c.filter='blur('+Math.max(2,22*W/sx)+'px)';
        ellipse(548,1268,347,64,rgba(ink,.26));c.restore();
        ellipse(510,1252,297,64,rgba(ink,.54));
        body(1150,42,296,82,dark,'#302D2C');
        body(1020,151,320,83,paint,'#A23B21');
        body(986,35,320,83,metal,'#F3D8B6');
        body(977,14,320,83,dark,'#2C2622');
        ellipse(510,977,281,66,metal);ellipse(510,977,277,63,'#51433B');
        ellipse(510,977,251,54,'#272321');
        ellipse(510,977,320,83,rgba('#100B04',.62*t*t));
        for(let i=-14;i<=14;i++){
          const theta=i/9.5,dx=312*Math.sin(theta),dy=82*Math.cos(theta);
          if(Math.abs(i)<3)continue;
          rect(510+dx,1050+dy,3,90,2,rgba('#46190C',.22));
        }
        rect(459,1175,102,22,11,ink);
        const j=sample(st.frame,m.settleFrame,m.settleFrame+20);
        if(changed){
          const k=1+.095*Math.sin(3*Math.PI*j)*(1-j)**2;
          const pulse=ease(sample(st.frame,m.settleFrame,m.settleFrame+21));
          rect(456-32*pulse,1172-18*pulse,108+64*pulse,28+36*pulse,32,rgba('#EEFCBB',.48*(1-pulse)));
          group(510,1186,k,1,()=>rect(-45,-7,90,14,7,'#E4FDAD'));
        }
        body(y-116,116,320,83,dark,'#696058');
        ellipse(510,y-118,317,82,gradient(194,830,[[0,'#7B7166'],[.55,'#504841'],[1,'#383532']]));
        for(let i=0;i<8;i++){
          const r=260-i*9;
          ellipse(510,y-119,r,r*.25,i%2?'#595148':'#413B35');
        }
        ellipse(510,y-120,174,42,'#544E48');
        rect(494,y-127,32,7,4,'#F8C19A');
        if(!changed && gap>86){
          c.save();c.globalAlpha*=clamp((gap-86)/120);
          path('M873 '+y+' V977 M859 '+y+' H887 M859 977 H887',rgba(ink,.6),3,[6,8]);c.restore();
        }
      });
    }
    function proof(){
      const {heroX:x,heroY:y}=st;
      const intro=s.intent==='arrival',end=s.intent==='result';
      const done=end||(!intro&&changed);
      const sub=sample(st.frame,m.settleFrame,m.settleFrame+14);
      if(intro){
        rect(181,873,658,306,56,ink);
        path('M181 912 L510 678 839 912 Z',ink);
        c.save();c.beginPath();c.rect(180,670,660,507);c.clip();slip(x,y,1,false);c.restore();
        path('M181 986 Q181 969 204 980 L510 1076 816 980 Q839 969 839 986 V1140 Q839 1188 788 1188 H232 Q181 1188 181 1140Z',accent);
        path('M205 1181 L445 1060 Q510 1035 575 1060 L815 1181',rgba(white,.12));
        if(L==='question')txt('؟',510,682,95,white);
      }else if(L==='desk'){
        const open=ease(sample(local,0,14));
        group(510,976,1,open,()=>{
          rect(-347,-351,694,587,52,ink);
          person(220,-278,1,mint,ink);
          txt('مكتب الموظف',-47,-275,52,white);
          path('M-278 -214 H275',rgba(white,.22),3);
        });
        slip(x,y,1,done);
        group(510,1135+64*(1-open),1,open,()=>{
          path('M-347 12 Q-347 -14 -322 -14 H-214 L-152 30 H319 Q347 30 347 59 V121 Q347 169 299 169 H-299 Q-347 169 -347 121Z',accent);
          path('M-60 92 H60',rgba(white,.7),9);
        });
      }else if(L==='ledger'){
        rect(166,646,688,576,50,ink);
        txt('سجلّ الطلب',510,717,48,white);
        slip(x,y,1,done);
        path('M758 1119 H258',rgba(white,.33),8);
        path('M758 1119 H'+(758-500*u),mint,8);
        for(const i of [0,1,2]) ellipse(758-250*i,1119,18,18,u>=i/2?mint:white);
      }else if(L==='orbit'){
        c.beginPath();c.arc(510,945,331,-Math.PI/2,1.5*Math.PI);c.lineWidth=5;c.strokeStyle=rgba(ink,.18);c.stroke();
        const th=-Math.PI/2+u*2*Math.PI;
        c.beginPath();c.arc(510,945,331,-Math.PI/2,th);c.lineWidth=14;c.strokeStyle=accent;c.stroke();
        person(510+331*Math.cos(th),945+331*Math.sin(th),1,accent,white);
        slip(x,y,.88,done);
      }else if(end){
        const k=L==='seal';
        if(k){
          ellipse(510,928,311,311,mint);
          ellipse(510,928,266,266,ink);
          tick(510,833,1.7,mint);txt(ticket,510,988,86,white);
        }else{
          rect(205,700,610,510,40,ink);
          txt('إيصال الطلب',510,784,50,mint);
          slip(510,y,.86,true);
          path('M270 1113 H750',rgba(white,.35),4,[12,12]);
          path('M397 1160 H623',rgba(white,.45),6,[5,9,2,13]);
        }
      }else{
        const e=ease(sample(local,0,15));
        group(510,831,1,e,()=>{
          path('M-230 -66 Q0 -285 230 -66',rgba(ink,.24),6,[12,12]);
          ellipse(-230,-66,53,53,accent);
          path('M-247 -66 H-213 M-230 -84 V-48',white,8);
          person(230,-66,1.1,done?ink:rgba(ink,.2),white);
          const xx=blend(-230,230,u);
          if(u>.08&&u<.92)ellipse(xx,-66-438*u*(1-u),15,15,accent);
        });
        slip(x,y,1,done);
      }
      if(!end){
        const status=intro?(L==='question'?'لمين يروح الطلب؟':'صندوق الوارد'):(done?(st.result||'تم الإسناد'):'بانتظار الإسناد');
        group(510,1436+10*(1-sub),1,1,()=>{
          if(done)person(242,0,.77,ink,mint);
          txt(status,done?-38:0,0,55,ink);
        });
      }
    }
    c.save();
    c.setTransform(W/sx,0,0,H/sy,0,0);
    rect(0,0,sx,sy,0,paper);
    const prod=p.kind==='product', story=p.kind==='story';
    const header=story?'تصوّر أولي':'نموذج تجريبي';
    const stage=wide?[1340,500,.82]:sq?[540,526,.625]:[510,970,1];
    const cx=wide?415:sq?540:510;
    const titleY=wide?455:sq?190:prod?333:457;
    const labelY=sq?88:262;
    const title=prod?(s.title||s.script):s.intent==='result'?(st.result||s.script):st.headline;
    const footY=wide?676:sq?925:1425;
    if(!prod)txt(header,cx,labelY,42,ink,700);
    const anim=m.holdTitle?1:ease(sample(local,0,Math.min(11,m.settleFrame-s.range.inFrame)));
    group(cx,titleY+24*(1-anim),1,.76+.24*anim,()=>{
      lines(title,0,0,sq?66:prod?75:title.length>19?58:93,wide?730:770,ink);
    });
    const zoom=1+m.zoom*sweep(sample(local,0,Math.min(100,s.range.outFrameExclusive-s.range.inFrame-1)));
    group(stage[0],stage[1],stage[2]*zoom,1,()=>{
      c.translate(-510,-970);
      if(prod)puck();
      else if(L==='pair'){
        for(const n of [-1,1]){
          const x=510+n*185;
          rect(x-144,720,288,480,30,white);
          rect(x-65,1050-210*v,130,210*v,18,n<0?accent:ink);
          txt(n<0?'B':'A',x,1124,60);
        }
        path('M180 1050H840',ink,4);
      }else if(ticket && ['arrival','assignment','result'].includes(s.intent))proof();
      else{
        if(L==='pin'){ellipse(510,920,148,148,accent);ellipse(510,920,55,55,paper);}
        else if(L==='steps'){
          for(let i=0;i<3;i++){ellipse(285+225*i,950,72,72,v>=i/2?accent:ink);txt(String(i+1),285+225*i,950,55,white);}
        }else{
          rect(170,738,680,398,42,ink);
          lines(s.keyword,510,930,70,610,white);
          rect(225,1073,565*v,8,4,mint);
        }
      }
    });
    if(!story&&s.intent==='result'){
      group(cx,footY,1,ease(sample(local,4,18)),()=>{
        rect(-287,-70,574,140,70,accent);
        c.font='700 58px "'+font+'", Arial, sans-serif';
        const span=c.measureText(s.script).width;
        const scale=Math.min(1,365/Math.max(1,span));
        const labelSize=58*scale;
        // A long CTA remains previewable. The renderer requests a shorter line.
        const left=-(span*scale+102)/2;
        txt(s.script,51,0,labelSize,white);
        group(left,0,1,1,()=>path('M66 0H0 M26 -26L0 0 26 26',white,9));
      });
    }
    if(prod)txt(changed?'إغلاق محكم':'الغطاء والقاعدة',cx,footY,sq?42:50,ink);
    if(!sq&&!prod){
      const progress=sample(st.frame,0,Math.max(1,p.durationFrames-50));
      rect(142,1552,736,6,3,rgba(ink,.14));rect(878-736*progress,1552,736*progress,6,3,accent);
    }
    c.restore();
    return st;
  }
  window.MDD={validate,retime,draw,state,ease,effects,eventFrame,audio:p=>p.cues};
})();
