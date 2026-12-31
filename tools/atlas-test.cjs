// Optional. Run with Node, Playwright and an installed Chrome or Chromium.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const studio=path.resolve(process.argv[2]||'skills/motion-design-director/studio');
const A=require(path.join(studio,'atlas.js'));
const counts=['motion','transition','look','scene'].map(k=>A.entries.filter(e=>e.kind===k).length);
assert.deepEqual(counts,process.argv.includes('--slice')?[5,6,4,6]:[100,30,20,50]);
for(const kind of ['motion','transition','look','scene']){
  const fields={motion:['start','end','example','anchor','quiet','arabic','cue','invoke','parameters','keys','curve'],
    transition:['start','end','anchor','velocity','durationRule'],look:['rhythm'],scene:['proof','layers','action','exit','fallback','cue','timing']};
  for(const e of A.entries.filter(x=>x.kind===kind)){
    for(const key of ['ar','en','id','goal','reject','requires',...fields[kind]])assert.ok(e[key],e.id+' missing '+key);
    assert.ok(e.peak>0&&e.peak<=e.settle&&e.settle<1,e.id);
    if(kind==='transition')assert.ok(Number.isInteger(e.overlapFrames)&&e.overlapFrames>=0);
  }
}
assert.deepEqual(A.overlap(),[[0,18],[5,23],[10,28]]);
for (const [a,b] of [[100,200],[200,100],[100,100]]){
  for(const fps of [24,25,30,60,30000/1001]){
    const t=seconds=>A.rebound(seconds*fps/(.8*fps),a,b);
    assert.equal(t(.8),b);assert.ok(Math.abs(t(.4)-(b+.06*(b-a)))<1e-8);
  }
  const xs=Array.from({length:1001},(_,i)=>A.rebound(i/1000,a,b));
  assert.equal(xs[0],a);assert.equal(xs.at(-1),b);
  assert.equal(Math.max(...xs.map(x=>Math.abs(x-a))),Math.abs(b-a)*1.06);
}
for (const t of [0,.25,.5,.75,1]){
  const pts=A.contour(t);
  for(let i=0;i<pts.length;i++){
    const [a,b]=pts[i],[c,d]=pts[(i+1)%pts.length];
    assert.ok((a-360)*(d-200)-(b-200)*(c-360)>0);
  }
}
assert.equal(A.launch(.16),-.04);
assert.ok(Math.abs(A.ease(.5)-.5)<1e-6);
assert.ok(A.ease(.5,true)>.95);
assert.equal(Math.abs(A.wiggle(1,4)),0);
(async()=>{
  const browser=await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH,headless:true} : {channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const page=await browser.newPage({offline:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await page.goto(pathToFileURL(path.join(studio,'gallery.html')).href);
    await page.waitForSelector('#strip canvas',{timeout:4000});
    const checks=await page.evaluate(()=>{
      const canvas=document.createElement('canvas');canvas.width=360;canvas.height=204;
      const {entries,draw}=window.MotionAtlas;
      const fingerprints=new Map(),issues=[];
      for(const e of entries){
        const frame=(p,lang='ar')=>{draw(canvas,e.id,p,lang);return canvas.toDataURL()};
        const strip=[0,.25,.5,.75,1].map(t=>frame(e.settle*t));
        if(new Set(strip).size<2)issues.push('Still: '+e.id);
        if(strip.at(-1)!==frame(1)||strip[1]!==frame(e.settle*.25))issues.push('Seek: '+e.id);
        if(entries.indexOf(e)<5){
          const quiet= [0,.25,.5,.75,1].map(t=>{draw(canvas,e.id,e.settle*t,'ar',true);return canvas.toDataURL()});
          if(quiet.join('')===strip.join('') || quiet.at(-1)!==strip.at(-1)&&e.id!=='physics.bounce')issues.push('Comparison: '+e.id);
        }
        const key=strip.join('');
        if(fingerprints.has(key))issues.push('Duplicate strip: '+e.id+' '+fingerprints.get(key));
        fingerprints.set(key,e.id);
        frame(.7,'en');
        draw(canvas,e.id,.24,'ar',true);
      }
      return issues;
    });
    assert.deepEqual(checks,[]);
    for (const width of [360,768,1440]) {
      await page.setViewportSize({width,height:960});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.click('#filters summary');
    await page.selectOption('#engine','Remotion');
    assert.equal(await page.locator('#list button').count(),0);
    await page.click('#reset');
    await page.selectOption('#family','physics');
    assert.ok(await page.locator('#list button').count()>=2);
    await page.click('#reset');
    await page.click('#filters summary');
    for(const e of A.entries.slice(0,5)){
      await page.fill('#q',e.id);await page.click('#list button');
      assert.equal(await page.textContent('#id'),e.id);
      await page.click('#play');
      await page.waitForFunction(n=>Number(document.getElementById('seek').value)===n,e.frames-1,{timeout:10000});
      await page.click('#again');
      await page.waitForFunction(n=>Number(document.getElementById('seek').value)<n,e.frames-1);
      await page.click('#settle');assert.equal(await page.inputValue('#seek'),String(e.move));
    }
    await page.fill('#q','bounce');await page.click('#list button');
    assert.equal(await page.textContent('#id'),'physics.bounce');
    await page.click('#again');await page.waitForFunction(()=>document.querySelector('#seek').value==='47');
    await page.click('#prev');assert.equal(await page.inputValue('#seek'),'46');
    await page.click('#next');assert.equal(await page.inputValue('#seek'),'47');
    await page.click('#settle');assert.equal(await page.inputValue('#seek'),'24');
    await page.click('#lang');assert.equal(await page.getAttribute('html','dir'),'ltr');
    for(const el of ['#still','#sheet']){
      const download=page.waitForEvent('download');await page.click(el);
      assert.equal(await (await download).failure(),null);
    }
    assert.deepEqual(errors,[]);
    console.log('Atlas OK',counts, '5 phases, seek, quiet and EN smoke, 3 widths, controls and PNG downloads');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
