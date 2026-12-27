/* Render original Arabic fixtures through the installed project's actual Canvas title
   path. node tools/rtl-test.cjs build/demo build/qa/rtl. No physical phone assumed. */
'use strict';
const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');

const [project='build/demo',out='build/qa/rtl'] = process.argv.slice(2);
const phrases = [
  'مَسار التجربة',
  'الطلب AX-204 جاهز',
  'المساحة 8,385.5 م²',
  'السعر 90,000 ر.ع.',
  'نسبة الإنجاز 75%',
  'المعاينة على الجوال تساعدنا نراجع وضوح العنوان قبل تصدير النسخة الأخيرة بالمقاس المطلوب للمشاهد',
  'الطلب (AX-204) رقم ٢٠٢٦',
  'نسبة الإنجاز 100%'
];
fs.mkdirSync(out,{recursive:true});
const output = name=>path.join(out,name);
async function launch() {
  const executablePath=process.env.MDD_HEADLESS_SHELL || process.env.CHROME_PATH;
  if (executablePath) return chromium.launch({executablePath});
  for (const channel of ['chrome','msedge',undefined]) {
    try { return await chromium.launch({channel}); }
    catch (error) { if (!channel) throw error; }
  }
}
(async()=>{
  const browser = await launch();
  try {
    const page = await browser.newPage({viewport:{width:360,height:800},offline:true,deviceScaleFactor:1});
    await page.goto(pathToFileURL(path.resolve(project,'index.html')).href);
    const rows = await page.evaluate(async phrases=>{
      const p = structuredClone(window.INITIAL_PLAN);
      if (p.width!==1080 || p.height!==1920) throw Error('Expected the portrait UI demo');
      const s = p.scenes.find(s=>s.intent==='assignment');
      const face = p.design.font;
      await document.fonts.load('700 93px "' + face + '"',phrases.join(' '));
      await document.fonts.ready;
      // Isolate the title layer from the project demo. No markup or text replacement
      // inside the engine. Instrument the canvas to measure its actual shaped lines.
      p.kind='story';
      s.intent='focus';
      s.options.find(o=>o.id===s.selectedOptionId).layout='focus';
      document.body.replaceChildren();
      document.querySelector('link[rel=stylesheet]').disabled=true;
      document.body.style.cssText='margin:0;display:grid;grid-template-columns:repeat(auto-fit,360px);background:#142a30;color:white';
      return phrases.map((phrase,i)=>{
        s.script=phrase;
        window.MDD.validate(p);
        const canvas=document.createElement('canvas');
        canvas.width=p.width;
        canvas.height=p.height;
        const ctx=canvas.getContext('2d'),drawText=ctx.fillText.bind(ctx),lines=[];
        ctx.fillText=function(text,x,y,...args) {
          const m = ctx.getTransform(), pt=m.transformPoint({x,y});
          if (pt.y>300 && pt.y<660) {
            const box=ctx.measureText(text);
            lines.push({
              text,dir:ctx.direction,font:ctx.font,baseline:pt.y,
              left:pt.x-box.actualBoundingBoxLeft,right:pt.x+box.actualBoundingBoxRight,
              top:pt.y-box.actualBoundingBoxAscent,bottom:pt.y+box.actualBoundingBoxDescent
            });
          }
          drawText(text,x,y,...args);
        };
        window.MDD.draw(canvas,p,s.motion.settleFrame);
        const strip = document.createElement('section');
        strip.style.cssText='width:360px;height:156px;overflow:hidden;position:relative;border-bottom:2px solid #142a30';
        canvas.style.cssText='display:block;width:360px;height:640px;position:absolute;left:0;top:-71px';
        const index = document.createElement('span');
        index.textContent=String(i+1).padStart(2,'0');
        index.style.cssText='position:absolute;left:10px;top:10px;color:#304e55;font:12px monospace';
        strip.append(canvas,index);
        document.body.append(strip);
        return {phrase,lines};
      });
    },phrases);
    await page.screenshot({path:output('rtl-page.png'),fullPage:true});
    for (let i=0;i<rows.length;i++) {
      await page.locator('section').nth(i).screenshot({path:output('rtl-'+(i+1)+'.png')});
    }
    await page.setViewportSize({width:720,height:632});
    await page.screenshot({path:output('rtl-split.png'),fullPage:true});
    const issues=[];
    for (const [i,row] of rows.entries()) {
      const flag = message => issues.push('Text '+(i+1)+' · '+message);
      const visible = row.lines.map(l=>l.text).join(' ').replace(/[\u2066-\u2069]/gu,'');
      if (visible!==row.phrase) flag('raw characters or spacing changed');
      if (i===5 && row.lines.length!==3) flag('expected three lines, got '+row.lines.length);
      for (const [j,line] of row.lines.entries()) {
        if (line.left<100 || line.right>900 || line.top<300 || line.bottom>640) flag('outside title guide');
        if (j && line.top<=row.lines[j-1].bottom) flag('overlapping line bounds');
        if (line.dir!=='rtl') flag('unexpected paragraph direction');
        if (/^(م²|ر\.ع\.)/.test(line.text)) flag('unit separated from value');
        if (/[0-9]%/.test(line.text) && !/\u2066[0-9]+%\u2069/u.test(line.text)) {
          flag('isolate Western percentages to keep the percent sign after the number');
        }
      }
    }
    if (rows[4].lines[0]?.baseline!==rows[7].lines[0]?.baseline) issues.push('Baseline shifted between 75% and 100%');
    const report={browser:browser.version(),engineFrame:[1080,1920],displayWidth:360,
      scope:'Desktop browser, 360 CSS px. Title area only. Check joins, punctuation and diacritics in the PNGs.',rows,issues};
    fs.writeFileSync(output('rtl-report.json'),JSON.stringify(report,null,2)+'\n');
    for (const row of rows) console.log(row.lines.map(l=>l.text).join(' | '));
    assert.deepEqual(issues,[]);
    console.log('PASS · actual Canvas title geometry and source text at a simulated 360px width');
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
