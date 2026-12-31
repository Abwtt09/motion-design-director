// Self-contained 9:16 geometry study. All positions are functions of the requested frame.
(function (root) {
  'use strict';
  const ink = '#181e2c', cream = '#f5efdf', orange = '#e94e24', blue = '#364bb0';
  const peach = '#ff7845', light = '#acc0ff';
  const title = '"Noto Naskh Arabic", "Times New Roman", serif';
  const sans = '"Noto Sans Arabic", "DejaVu Sans", Arial, sans-serif';
  const mono = '"DejaVu Sans Mono", Consolas, monospace';
  const TAU = 2 * Math.PI;
  const clamp = x => Math.min(1, Math.max(0, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = k => k * k * (3 - 2 * k);
  const snap = x => 1 - (1 - x) ** 4;
  const step = (f, start, end, curve = smooth) => curve(clamp((f - start) / (end - start)));

  // Equal 20 by 10 halves in a normalized 20 by 20 square. The camera tracks
  // their midpoint. Lift before moving across, drop only once edges clear.
  function layout(f) {
    const across = step(f, 138, 160);
    const lift = step(f, 128, 139) * (1 - step(f, 160, 173));
    const drop = step(f, 160, 176);
    const recap = step(f, 222, 245);
    const w = lerp(554, 732 / 2, step(f, 127, 156));
    const dx = (w + 16) * across - 16 * step(f, 176, 179);
    const dy = (w / 2) * (1 - drop) + lift * 62;
    const cy = lerp(944, 1110, recap);
    return {w, h: w / 2, lower: [540 - dx/2, cy + dy/2], upper: [540 + dx/2, cy - dy/2]};
  }

  // Audio events use visible frames. The drawing never reads the audio clock.
  const cues = [[12,'paper',-7,.21], [52,'click',-7,.08], [56,'air',-6,.49],
    [74,'contact',-6,.21], [123,'paper',-9,.22], [138,'air',-5,.62],
    [179,'contact',-4,.20], [224,'paper',-7,.28], [245,'contact',-8,.2]];

  function draw(canvas, f, {side=20} = {}) {
    if (!Number.isInteger(f) || f < 0 || f >= 300 || canvas.width * 16 !== canvas.height * 9)
      throw Error('Use a portrait 9:16 canvas and a frame from 0 through 299');
    if (!Number.isInteger(side) || side % 2 || side < 10 || side > 50)
      throw Error('Enter an even side from 10 through 50');
    const c = canvas.getContext('2d');
    const t = (a,b,curve) => step(f,a,b,curve);
    function layer(alpha, fn) {
      if (alpha <= 0) return;
      c.save();
      c.globalAlpha *= clamp(alpha);
      fn();
      c.restore();
    }
    function rect(x,y,w,h,color) {
      c.fillStyle=color;
      c.fillRect(x,y,w,h);
    }
    function stroke(pts, color, width=2) {
      c.beginPath();
      pts.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
      c.strokeStyle=color;
      c.lineWidth=width;
      c.stroke();
    }
    function dot(x,y,r,color) {
      c.fillStyle=color;
      c.beginPath();
      c.arc(x,y,r,0,TAU);
      c.fill();
    }
    // Center vertically on the ink, including Arabic dots. Leave the
    // shaping of each joined run to the platform's font engine.
    function text(s,x,y,size,col,font=title,rtl=true,maxWidth=824) {
      c.font='700 '+size+'px '+font;
      c.textAlign='center';
      c.textBaseline='alphabetic';
      c.direction=rtl?'rtl':'ltr';
      const m=c.measureText(s);
      const scale=Math.min(1,maxWidth/Math.max(m.width,1));
      c.save();
      c.translate(x,y);
      c.scale(scale,scale);
      c.fillStyle=col;
      c.fillText(s,0,
        (m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
      c.restore();
    }
    function inkSweep(x,y,w,p,col) {
      const path = [];
      for(let i=0;i<=90*p;i++) {
        const u=i/90;
        path.push([x+w*(.5-u), y+26*u*u-19*u+6*Math.sin(7*u)]);
      }
      for(let i=path.length-1;i>=0;i--)
        path.push([path[i][0],path[i][1]+3+16*Math.sin(i/90*Math.PI)+Math.sin(i*4)]);
      c.fillStyle=col;
      c.beginPath();
      for(const v of path) c.lineTo(...v);
      c.fill();
    }
    function cross(x,y,r,col) {
      stroke([[x-r,y],[x+r,y]],col);
      stroke([[x,y-r],[x,y+r]],col);
    }
    function plate(x,y,w,h,col,pattern,shadow=0) {
      const l=x-w/2, top=y-h/2;
      if (shadow) {
        layer(.2,()=>rect(l+shadow,top+shadow,w,h,ink));
        rect(l,top+shadow,w,h,ink);
      }
      rect(l,top,w,h,col);
      layer(.29,()=>{
        c.beginPath();
        c.rect(l,top,w,h);
        c.clip();
        if(pattern==='hatch') {
          const pitch = Math.max(w/28,10);
          for(let d=-h;d<w;d+=pitch) stroke([[l+d,top+h],[l+d+h,top]],cream,2);
        } else {
          for(let i=1;i<8;i++) {
            rect(l+i*w/8,top,1.7,h,cream);
            if (i*w/8<h-.1) rect(l,top+i*w/8,w,1.7,cream);
          }
        }
      });
    }
    function pointer(x,y) {
      c.save();
      c.translate(x,y);
      c.rotate(-.18);
      c.beginPath();
      for(const v of [[0,0],[4,68],[19,54],[31,82],[45,75],[33,48],[56,47]]) c.lineTo(...v);
      c.closePath();
      c.lineJoin='round';
      c.strokeStyle=cream;
      c.lineWidth=8;
      c.stroke();
      c.fillStyle=ink;
      c.fill();
      c.restore();
    }
    function dimension(x,y,w,label,col,p,vertical=false) {
      layer(p,()=>{
        c.translate(x,y);
        if(vertical) c.rotate(-Math.PI/2);
        const a=w*p/2;
        stroke([[-a,0],[a,0]],col,2);
        for(const i of [-a,a]) stroke([[i-9,12],[i+9,-12]],col,4);
        text(String(label)+' m',0,vertical?-33:46,44,col,mono,false,w+16);
      });
    }
    function measureArea(y,fg,accent,p) {
      layer(p,()=>{
        c.translate(0,36*(1-p));
        text(String(side*side)+' m²',540,y,92,fg,mono,false,620);
        inkSweep(540,y+73,422,p,accent);
      });
    }
    function word(s,x,y,size,fg,k) {
      layer(1,()=>{
        c.beginPath();
        c.rect(x-466,y-.72*size,932,1.45*size);
        c.clip();
        text(s,x,y+(1-k)*1.43*size,size,fg);
      });
    }
    function hook() {
      const out=t(51,62);
      const settle=t(0,18,snap);
      layer(1-out,()=>{
        c.translate(540,939+108*out);
        const z=1+.29*(1-settle)-out*.1;
        c.scale(z,z);
        text('أيّهما',0,-166,252,ink);
        word('أكبر؟',0,123,326,orange,t(4,17,snap));
        inkSweep(0,338,552,t(12,24),ink);
      });
      layer(.64*t(17,27)*(1-out),()=>{
        const extent=t(17,27);
        for (const [x,y,a] of [[845,956,-.53],[868,1002,-.14],[864,1051,.22]]) {
          stroke([[x,y],[x+74*extent*Math.cos(a),y+74*extent*Math.sin(a)]],orange,9);
        }
      });
      // Small plates frame the question. Only the selected square carries
      // forward into the next pose, retaining its identity and orientation.
      for (const i of [0,2,3,4,5,1]) {
        const row=i>2?1:-1;
        const col=i%3-1;
        const chosen=i===1;
        const exit=chosen?0:t(52,67);
        const appear=t(-9+i*2,18+i*2,snap);
        const rest=t(54,74);
        const angle=(col*.18+row*.14)*(1-rest)+(1-appear)*row*.8
          +.085*Math.sin(f*.119+i*1.6)*(1-rest);
        const x=540+col*(305+441*exit);
        const y=lerp(940+row*(516+col*col*12+exit*127+40*(1-appear)+11*Math.sin(f*.12+i)),944,chosen?rest:0);
        const w=lerp(i%2?132:264,554,chosen?rest:0);
        const h=i%2?w:w/4;
        layer(1-exit,()=>{
          c.translate(x,y);
          c.rotate(angle);
          plate(0,0,w,h,chosen?blue:[orange,blue,ink,ink,orange,blue][i],
            i%2?'grid':'hatch',12*(1-rest));
          if (chosen) {
            layer(t(48,52)*(1-t(56,66)),()=>{
              for(const a of [-1,1]) for(const b of [-1,1]){
                rect(a*w/2-9,b*h/2-9,18,18,cream);
                rect(a*w/2-6,b*h/2-6,12,12,ink);
              }
            });
          }
        });
      }
      layer(t(33,42)*(1-t(55,63)),()=>{
        const p=t(33,51,snap);
        pointer(950-350*p,687-212*p-70*Math.sin(p*Math.PI)+10*(t(51,53)-t(53,56)));
      });
    }
    function drawing() {
      const {w,h,upper,lower}=layout(f);
      const cut=t(117,127);
      const recap=t(222,245);
      const first=t(74,88)*(1-t(116,127));
      const second=t(179,190)*(1-t(216,228));
      const plain=t(61,74)*(1-t(114,125));
      const fg = f<131||f>=229?ink:cream;
      layer(.36*t(132,140)*(1-t(167,177)),()=>{
        c.setLineDash([6,11]);
        c.strokeStyle=light;
        c.lineWidth=3;
        c.strokeRect(lower[0]-w/2,lower[1]-3*h/2,w,h);
        c.strokeRect(lower[0]+w/2,lower[1]-h/2,w,h);
      });
      if(f>=74) {
        if(f<=117) plate(540,944,w,w,blue,'grid');
        else {
          plate(...lower,w,h,blue,'grid');
          layer(t(124,135),()=>plate(...lower,w,h,light,'grid'));
          plate(...upper,w,h,orange,'hatch',0);
          if(cut<1) {
            // The moving chalk point reveals one half, with no crossfade.
            layer(1,()=>{
              c.beginPath();
              c.rect(263,667,554*(1-cut),277);
              c.clip();
              plate(540,944,w,w,blue,'grid');
            });
          }
        }
        layer(t(117,120)*(1-t(130,138)),()=>{
          const a=step(f,117,127);
          stroke([[817,944],[817-554*a,944]],cream,5);
          dot(817-554*a,944,10,cream);
        });
      }
      layer(.41*t(70,83)*(1-t(114,122)),()=>{
        c.setLineDash([3,9]);
        const a=step(f,70,83)*375;
        for(const x of [263,817]) stroke([[x,667],[x,667-a]],blue,2);
        for(const y of [667,1221]) stroke([[817,y],[817+a*.46,y]],blue,2);
      });
      layer(plain,()=>word('المربّع',540,410,202,ink,t(63,79,snap)));
      layer(first,()=>{
        dimension(540,1238,w,side,ink,first);
        dimension(246,944,w,side,ink,first,true);
        for (const i of [-1,1]) for (const j of [-1,1])
          cross(540+i*277,944+j*277,10,ink);
      });
      // Keep the invariant on one baseline as the shapes move. Switch ink
      // at the precise wipe boundary using two complementary clipping paths.
      const show = t(84,96)*(1-t(214,224));
      if(show>0) {
        for(const dark of [false,true]) layer(1,()=>{
          const seam=944+976*wipe;
          c.beginPath();
          c.rect(0,dark?0:seam,1080,dark?seam:1920-seam);
          c.clip();
          measureArea(1470,dark?cream:ink,dark?peach:orange,show);
        });
      }
      layer(t(131,141)*(1-t(162,174)),()=>{
        word('نحرّك النصف',540,454,157,cream,t(128,141,snap));
        // Trace the corner of the actual path in the moving camera.
        const a=upper[0]+w/2-5, b=upper[1]-h/2;
        stroke([[a-93,b-34],[a+23,b-34],[a+23,b+33]],peach,6);
        stroke([[a+8,b+16],[a+23,b+33],[a+38,b+16]],peach,6);
      });
      layer(t(171,181)*(1-t(215,226)),()=>{
        word('المستطيل',540,472,194,cream,t(170,183,snap));
      });
      layer(second,()=>{
        dimension(540,1063,2*w,2*side,cream,second);
        dimension(148,944,h,side/2,cream,second,true);
      });
      if(recap>0) {
        const s=step(f,227,244);
        const topY=lerp(473,610,s);
        layer(s,()=>{
          plate(540,topY,w,w,blue,'grid');
          text(side+' × '+side+' m',540,topY+w/2+63,49,fg,mono,false);
        });
        layer(t(232,246),()=>{
          text((side*2)+' × '+(side/2)+' m',540,lower[1]+h/2+63,49,ink,mono,false);
          for(const dy of [-10,10]) rect(502,959+dy,76,9,orange);
        });
        layer(t(235,246),()=>word('نفس المساحة',540,1436,157,ink,t(234,246,snap)));
        measureArea(1597,ink,orange,t(242,256,snap));
      }
    }
    c.save();
    c.scale(canvas.width/1080,canvas.height/1920);
    rect(0,0,1080,1920,cream);
    const wipe=t(122,133)*(1-t(218,231));
    rect(0,944*(1-wipe),1080,1920*wipe,ink);
    const lineColor=wipe>.88?cream:ink;
    layer(.105,()=>{
      for(const x of [85,995]) rect(x,0,2,1920,lineColor);
      for(const y of [191,1719]) rect(0,y,1080,2,lineColor);
    });
    layer(.57,()=>{
      for(const x of [85,995]) for(const y of [191,1719]) cross(x,y,14,lineColor);
      for(let i=0;i<=40;i++) {
        const len=i%5?8:21;
        rect(85+i*22.75,191-len,2,len,lineColor);
      }
    });
    layer(.80,()=>{
      text('هندسة',886,254,35,lineColor,sans);
      text('0'+(f<53?1:f<130?2:f<225?3:4)+' / 04',222,254,33,lineColor,mono,false);
    });
    if(f<74) hook();
    if(f>=61) drawing();
    // Stationary paper flecks. Seed per frame so a seek matches playback.
    layer(.095,()=>{
      let seed=739;
      for(let i=0;i<3600;i++) {
        seed=seed*16807 % (2**31-1);
        const x=seed%1080;
        seed=seed*16807 % (2**31-1);
        rect(x,seed%1920,1.3+i%3,.85+i%2,lineColor);
      }
    });
    c.restore();
  }
  const scene={fps:30,frames:300,layout,draw,cues};
  if (typeof module==='object' && module.exports) module.exports=scene;
  else root.Editorial=scene;
})(globalThis);
