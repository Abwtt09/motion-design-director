// Exercise the same scene in Node and in an offline browser.
// Use --browser for the optional Playwright pass. Set CHROME_PATH for a system browser.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {createCanvas} = require('@napi-rs/canvas');

const scene = require('../skills/motion-design-director/studio/editorial.js');

assert.equal(scene.frames, scene.fps * 10);
for (let f=0; f<scene.frames; f++) {
  const {w,h,lower,upper} = scene.layout(f);
  assert.equal(w, 2*h);
  assert.ok(Math.abs(upper[0]-lower[0]) >= w-1e-6 || Math.abs(upper[1]-lower[1]) >= h-1e-6);
  for (const [x,y] of [lower,upper]) {
    assert.ok(x-w/2 >= 85 && x+w/2 <= 995 && y-h/2 >= 600 && y+h/2 <= 1250);
  }
}
const square = scene.layout(106), rectangle = scene.layout(210);
assert.deepEqual(square.upper, [540,944-square.h/2]);
assert.deepEqual(rectangle.upper, [540+rectangle.w/2,944]);
for(const [f,source,gain,tail] of scene.cues) {
  assert.ok(f>=0 && f+tail*scene.fps<=scene.frames && gain<=0);
  assert.ok(['click','contact','air','paper'].includes(source));
}
const canvas = createCanvas(270,480);
function render(frame,side=20) {
  scene.draw(canvas,frame,{side});
  return Buffer.from(canvas.data());
}
for(let frame=0; frame<scene.frames; frame++) scene.draw(canvas,frame);
const first = render(106);
render(299,50);
assert.ok(first.equals(render(106)));
assert.ok(!first.equals(render(106,10)));
assert.ok(render(267).equals(render(299)));
assert.throws(()=>render(-1));
assert.throws(()=>render(300));
assert.throws(()=>render(77,23));
// Guard against missing or off-canvas Arabic title ink and broken color contrast.
function countInk(f,y1,y2,bright) {
  const raw = render(f);
  let count=0;
  for(let y=y1; y<y2; y++) for(let x=38; x<232; x++) {
    const r=raw[(y*270+x)*4];
    if(bright?r>190:r<110) count++;
  }
  return count;
}
assert.ok(countInk(106,74,142,false)>300);
assert.ok(countInk(210,81,161,true)>300);
assert.ok(countInk(299,332,383,false)>300);

console.log('All 300 scene frames, FX ranges, Arabic title ink, dimensions and random seeks passed.');
if (process.argv.includes('--browser')) (async()=>{
  const {chromium} = require('playwright');
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || undefined});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844}, offline:true});
    const faults=[];
    page.setDefaultTimeout(5000);
    page.on('pageerror', e=>faults.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname,'../skills/motion-design-director/studio/editorial.html')).href);
    await page.locator('[data-frame="246"]').click();
    assert.equal(await page.inputValue('#seek'),'246');
    await page.locator('#side').press('End');
    assert.match(await page.textContent('#area'), /2500/);
    assert.match(await page.textContent('#command'), /--side 50/);
    await page.locator('#next').click();
    assert.equal(await page.inputValue('#seek'),'247');
    await page.locator('#play').click();
    await page.waitForFunction(()=>Number(document.getElementById('seek').value)>249);
    await page.locator('#prev').click();
    assert.equal(await page.textContent('#play'),'تشغيل');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(faults,[]);
    console.log('Arabic scene geometry, FX, title ink, seek, dims and playback passed.');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
