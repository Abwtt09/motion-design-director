/* Offline integration test. node tools/planner-test.cjs build/demo build/qa [build/product]
   Requires playwright and Chromium, Chrome or Edge. Run against generated UI demo. */
'use strict';
const {chromium} = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const [dir='build/demo', out='build/qa', product] = process.argv.slice(2);
const target = name => path.join(out,name);
const url = folder => pathToFileURL(path.resolve(folder,'index.html')).href;
const note = 'ثبّت رقم الطلب أثناء التسليم للموظف.';
const A = '[data-option="assign-route"]', B = '[data-option="assign-desk"]';
fs.mkdirSync(out,{recursive:true});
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
  const moved = fs.mkdtempSync(path.resolve(out,'مشروع منقول '));
  const copies = ['index.html','project.js','planner.js','planner.css','engine.js','plan.json'];
  try {
    const errors = [];
    const open = async (folder=dir, fallback=false) => {
      const page = await browser.newPage({
        viewport:{width:1440,height:980},acceptDownloads:true,offline:true,reducedMotion:'reduce'
      });
      page.setDefaultTimeout(5500);
      page.on('pageerror',err=>errors.push(err.message));
      page.on('console',msg=>{ if (msg.type()==='error') errors.push(msg.text()); });
      page.on('request',req=>{
        if (/^https?:/.test(req.url())) errors.push('External request '+req.url());
      });
      // Exercise the real download fallback even on browsers with the native file picker.
      if (fallback) await page.addInitScript(()=>{window.showSaveFilePicker=undefined;});
      await page.goto(url(folder));
      await page.locator('#options button').first().waitFor();
      return page;
    };
    let p = await open();
    const click = selector => p.locator(selector).click();
    const text = selector => p.locator(selector).textContent();
    const value = selector => p.locator(selector).inputValue();
    const attr = (selector,key='aria-pressed') => p.locator(selector).getAttribute(key);
    const download = async (selector,file) => {
      const [d] = await Promise.all([p.waitForEvent('download'),click(selector)]);
      await d.saveAs(target(file));
      assert.equal(await d.failure(),null);
      return JSON.parse(fs.readFileSync(target(file),'utf8'));
    };
    const upload = async (data,reject=false) => {
      const [chooser] = await Promise.all([p.waitForEvent('filechooser'),click('#import')]);
      await chooser.setFiles(typeof data==='string' ? data : {
        name:'input.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))
      });
      await p.locator(reject?'#feedback.error':'#feedback:not(.error)').waitFor({state:'visible'});
      await click('#close');
    };
    const frame = () => p.locator('#frame').evaluate(el=>el.toDataURL());
    const screenshot = name => p.screenshot({path:target(name+'.png'),fullPage:true});
    const expected = await p.evaluate(()=>window.INITIAL_PLAN);
    assert.equal(await attr(A),'true');
    const before = await frame();
    assert.equal(new Set(await p.locator('#options canvas').evaluateAll(items=>items.map(el=>el.toDataURL()))).size,4);
    await click(B);
    const after = await frame();
    assert.notEqual(before,after);
    await p.locator('#notes').fill(note);
    await click('#visual');
    assert.equal(await attr('#dirty','data-state'),'dirty');
    assert.equal(await p.locator(A).isDisabled(),true);
    const result = await download('#export','B.json');
    const b = result.scenes[1];
    assert.equal(b.selectedOptionId,'assign-desk');
    assert.equal(b.notes,note);
    assert.equal(b.locked.visual,true);
    assert.deepEqual(result.scenes[0],expected.scenes[0]);
    assert.deepEqual(result.scenes[2],expected.scenes[2]);
    await click('#receipt');
    assert.equal(await attr('#dirty','data-state'),'clean');
    await p.close();
    // Reopen a physical copy under a different URL, without browser-side state.
    for (const file of copies) fs.copyFileSync(path.join(dir,file),path.join(moved,file));
    p=await open(moved,true);
    await upload(target('B.json'));
    assert.equal(await frame(),after);
    assert.equal(await attr(B),'true');
    assert.equal(await value('#notes'),note);
    assert.equal(await attr('#visual'),'true');
    const rendered = await p.evaluate(plan=>{
      const canvas=document.createElement('canvas');
      canvas.width=plan.width; canvas.height=plan.height;
      window.MDD.validate(plan);
      window.MDD.draw(canvas,plan,102);
      return canvas.toDataURL();
    },result);
    assert.equal(after,rendered);
    fs.writeFileSync(target('A-102.png'),Buffer.from(before.split(',')[1],'base64'));
    fs.writeFileSync(target('B-102.png'),Buffer.from(after.split(',')[1],'base64'));
    console.log('PASS · select B, Arabic notes, visual lock, export, close, move to new Arabic path, fresh import, renderer pixel match at F102');

    for (const [width,height] of [[1440,980],[768,1024],[360,800]]) {
      await p.setViewportSize({width,height});
      for (const lang of ['ar','en']) {
        assert.equal(await attr('html','lang'),lang);
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width+' '+lang);
        const boxes = await Promise.all(['#scriptPanel','#view','#choices'].map(id=>p.locator(id).boundingBox()));
        if (width===1440) assert(lang==='ar' ? boxes[0].x>boxes[1].x && boxes[1].x>boxes[2].x :
          boxes[0].x<boxes[1].x && boxes[1].x<boxes[2].x);
        if (width===360) assert(boxes[0].y<boxes[1].y && boxes[1].y<boxes[2].y);
        await screenshot('planner-'+lang+'-'+width);
        await click('#back');
        assert.equal(await value('#seek'),'101');
        await click('#next');
        assert.equal(await frame(),after);
        await click('#lang');
      }
    }
    await p.setViewportSize({width:1440,height:980});
    await click('#guides'); assert(await p.locator('#safe').isVisible());
    await click('#guides'); assert(await p.locator('#safe').isHidden());
    await click('#mute'); assert.equal(await attr('#mute'),'false');
    await click('#mute'); assert.equal(await attr('#mute'),'true');
    await click('#all');
    assert.equal(await p.locator('#board button').count(),3);
    await p.locator('#seek').focus();
    await p.keyboard.press('End');
    assert.equal(await value('#seek'),'269');
    await p.keyboard.press('Home');
    assert.equal(await value('#seek'),'0');
    await click('#board [data-beat="b-02"]');
    await click('#single');
    const track = await p.locator('#seek').boundingBox();
    await p.mouse.click(track.x+track.width*.8,track.y+track.height/2);
    assert(Number(await value('#seek'))>130);
    await click('#stress'); assert.equal(await frame(),after);
    await p.locator('#speed').selectOption('0.5');
    await click('#replay');
    await p.waitForFunction(()=>Number(document.querySelector('#seek').value)>62);
    await click('#play');
    const stopped = Number(await value('#seek'));
    assert(stopped>=63 && stopped<102);
    await p.waitForTimeout(130); assert.equal(Number(await value('#seek')),stopped);
    await p.locator('#speed').selectOption('1');
    await click('#play');
    await p.waitForFunction(n=>Number(document.querySelector('#seek').value)>n+3,stopped);
    await click('#play');
    await click('#stress'); assert.equal(await frame(),after);
    console.log('PASS · RTL and LTR 360/768/1440, guides, mute, sequence, keyboard, seek, replay, speed, pause, step');

    const rejection = async mutate => {
      const bad = structuredClone(result);
      bad.revision++;
      mutate(bad);
      await upload(bad,true);
      assert.equal(await value('#notes'),note);
      assert.equal(await attr(B),'true');
      assert.equal(await text('#revision'),'r'+result.revision);
    };
    for (const mutate of [
      x=>x.projectId=x.brand.projectId='other',
      x=>x.schemaVersion=2,
      x=>x.revision=1,
      x=>{ x.revision=result.revision; x.scenes[0].notes='conflict'; },
      x=>x.scenes[1].range.outFrameExclusive=-1,
      x=>x.scenes[1].options[1].id=x.scenes[1].options[0].id,
      x=>x.scenes[1].locked.visual='true',
      x=>x.scenes[1].locked.visual=false,
      x=>x.scenes[1].selectedOptionId='assign-route',
      x=>x.scenes[1].motion.zoom=.03,
      x=>x.scenes[1].motion.holdTitle=true,
      x=>x.assets[0].status='missing',
      x=>x.design.font='Unsupported font',
      x=>Object.assign(x.assets[0],{status:'linked',path:'../outside.svg'})
    ]) await rejection(mutate);
    fs.writeFileSync(target('broken.json'),'{');
    await upload(target('broken.json'),true);
    assert.deepEqual(await download('#save','preserved.json'),result);
    await click('#receipt');
    console.log('PASS · rejected corruption, stale and conflicting drafts, foreign IDs, lock changes, invalid assets, font and ranges without data loss');
    const request = await download('#request','request.json');
    assert.equal(request.beatId,'b-02');
    assert.equal(request.scene.notes,note);
    assert.deepEqual(request.scene.locked,b.locked);
    await click('#close');
    await upload({...request.response,script:'cannot patch this'},true);
    const changed = structuredClone(request.response);
    changed.options[1].label='locked';
    await upload(changed,true);
    const reply = structuredClone(request.response);
    const literal = '<mark>الحالة</mark>';
    reply.options[0].label=literal;
    reply.options.reverse();
    await upload(reply);
    assert.equal(await attr(B),'true');
    assert((await text(A)).includes(literal));
    assert.equal(await p.locator('#options mark').count(),0);
    await upload(reply,true);
    const revised = await download('#save','revised.json');
    assert.equal(revised.revision,result.revision+1);
    assert.deepEqual(revised.scenes[0],result.scenes[0]);
    assert.deepEqual(revised.scenes[2],result.scenes[2]);
    assert.deepEqual(revised.scenes[1],{...b,options:reply.options});
    await click('#receipt');
    await click('#undo');
    assert(!(await text(A)).includes(literal));
    assert.equal(await frame(),after);
    console.log('PASS · scoped options request and response, fixed ID after reordering, literal markup, stale response, undo, save fallback');

    await click('#copy');
    await click('#beats [data-beat="b-03"]');
    await click('#timingLock');
    await click('#beats [data-beat="b-02"]');
    await click('#editor summary');
    assert(await p.locator('#copyInput').isDisabled());
    assert(await p.locator('#zoomInput').isDisabled());
    assert(await p.locator('#lengthInput').isEnabled());
    await p.locator('#lengthInput').fill('132');
    await click('#changes button');
    assert((await text('#notice')).includes('b-03'));
    assert.equal(await text('#duration'),'9.000 s');
    await click('#undo'); // discard uncommitted length
    await click('#undo'); // unlock b-03
    await click('#beats [data-beat="b-02"]');
    await p.locator('#lengthInput').fill('132');
    await click('#changes button');
    assert.equal(await text('#duration'),'9.400 s');
    assert((await text('#delta')).includes('132'));
    const retimed = await download('#save','retimed.json');
    assert.deepEqual(retimed.scenes[1].locked,{visual:true,timing:false,copy:true});
    assert.equal(retimed.scenes[1].selectedOptionId,'assign-desk');
    assert.equal(retimed.scenes[2].range.inFrame,192);
    assert.equal(retimed.scenes[1].motion.settleFrame,106);
    await click('#receipt');
    const invalidCopy=structuredClone(retimed);
    invalidCopy.revision++;
    invalidCopy.scenes[1].script='edited';
    await upload(invalidCopy,true);
    await click('#visual');
    await click('#copy');
    await p.locator('#zoomInput').fill('4');
    await p.locator('#copyInput').fill('يصل للموظف');
    await click('#changes button');
    assert.equal(await text('#script'),'يصل للموظف');
    const edited=await download('#save','edited.json');
    assert.equal(edited.scenes[1].motion.zoom,.04);
    await click('#receipt');
    const missing=structuredClone(edited);
    missing.revision++;
    missing.assets.push({id:'unavailable',label:'لقطة مفقودة',status:'missing'});
    missing.scenes[1].options[0].assetIds.push('unavailable');
    await upload(missing);
    assert(await p.locator(A).isDisabled());
    assert((await text('#issues')).includes('b-02'));
    assert((await text(A)).includes('unavailable'));
    console.log('PASS · independent copy/visual/timing locks, conflicting downstream timing, duration, zoom, copy, missing asset warnings');
    await p.close();

    if (product) {
      p=await open(product);
      assert((await text('#cue')).includes('126'));
      await click('#editor summary');
      await p.locator('#lengthInput').fill('300');
      await click('#changes button');
      assert((await text('#cue')).includes('158'));
      assert.equal(await text('#duration'),'10.000 s');
      const productPlan=await download('#export','product-retimed.json');
      assert.equal(productPlan.cues[0].eventFrame,158);
      await click('#receipt');
      await p.evaluate(()=>{
        // Observe actual Web Audio starts. This is not a listening test.
        window.starts=0;
        const original=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args) {
          original.apply(this,args);
          window.starts++;
        };
      });
      const cross=async()=>{
        await click('#stress');
        await click('#back');
        await click('#play');
        await p.waitForFunction(()=>Number(document.querySelector('#seek').value)>160);
        await click('#play');
      };
      await cross();
      assert.equal(await p.evaluate(()=>window.starts),0);
      await click('#mute');
      await cross();
      assert.equal(await p.evaluate(()=>window.starts),1);
      await p.locator('#sfx').selectOption('synth:air');
      await p.locator('#gain').fill('-18.5');
      await click('#changes button');
      const air=await download('#export','air.json');
      assert.equal(air.cues[0].source,'synth:air');
      assert.equal(air.cues[0].gain,-18.5);
      assert.equal(air.cues[0].eventFrame,air.scenes[0].motion.startFrame);
      await click('#receipt');
      await p.locator('#sfx').selectOption('none');
      await click('#changes button');
      const silent=await download('#export','silent.json');
      assert.equal(silent.cues.length,0);
      await click('#receipt');
      await click('#undo');
      assert.equal(await value('#sfx'),'synth:air');
      await click('#timingLock');
      assert(await p.locator('#sfx').isDisabled());
      assert(await p.locator('#gain').isDisabled());
      await p.close();
      console.log('PASS · product cue moved F126 → F158, Web Audio started once when unmuted, zero muted. No listening claim.');
    }

    assert.deepEqual(errors,[]);
    console.log('PASS · no external requests or browser errors');
  } finally {
    await browser.close();
    for (const file of copies) {
      const created=path.join(moved,file);
      if (fs.existsSync(created)) fs.unlinkSync(created);
    }
    fs.rmdirSync(moved);
  }
})().catch(error=>{ console.error(error); process.exitCode=1; });
