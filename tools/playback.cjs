// Exercise real MP4 decoders and their presentation clocks, independent of canvas rendering.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [dir,...movies]=process.argv.slice(2);
fs.mkdirSync(dir,{recursive:true});
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,headless:true,
   args:['--autoplay-policy=no-user-gesture-required']});
 const records=[];
 try {
  for(const file of movies){
   const name=path.basename(file,'.mp4');
   const product=name==='geometry';
   for(const muted of product?[false,true]:[true]){
    const page=await browser.newPage({viewport:{width:360,height:640},offline:true});
    await page.goto(pathToFileURL(path.resolve(file)).href,{waitUntil:'domcontentloaded'});
    const record=await page.evaluate(async muted=>{
      const v=document.querySelector('video');
      v.pause();v.autoplay=false;v.controls=false;v.muted=muted;
      await new Promise((ok,bad)=>{v.oncanplaythrough=ok;v.onerror=bad;v.load();});
      await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
      const before=v.getVideoPlaybackQuality();
      v.style.cssText='width:360px;height:640px;object-fit:contain;';
      v.playbackRate=1;
      const clock=performance.now(),ppt=[];
      function cb(now,data){ppt.push(Math.round(data.mediaTime*30));v.requestVideoFrameCallback(cb);}
      v.requestVideoFrameCallback(cb);
      const end=new Promise((ok,bad)=>{v.onended=ok;v.onerror=bad;setTimeout(()=>bad(Error('Playback timeout')),22000)});
      await v.play();await end;
      const q=v.getVideoPlaybackQuality();
      return {time:v.currentTime,seconds:(performance.now()-clock)/1000,muted:v.muted,rate:v.playbackRate,
        decodedAfterStart:q.totalVideoFrames-before.totalVideoFrames,dropped:q.droppedVideoFrames-before.droppedVideoFrames,callbacks:ppt.length,first:ppt[0],last:ppt.at(-1)};
    },muted);
    assert.equal(record.time,product?8:9);assert.equal(record.rate,1);
    records.push({name,...record});
    if(!muted||!product){
      await page.evaluate(async points=>{
        const v=document.querySelector('video'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
        canvas.width=1200;canvas.height=3*452;
        for(const [i,f] of points.entries()){
          await new Promise((ok,bad)=>{v.onseeked=ok;v.onerror=bad;v.currentTime=(f+.25)/30;});
          const x=i%5*240,y=Math.floor(i/5)*452;
          ctx.drawImage(v,x,y,240,426);ctx.fillStyle='#17242a';ctx.fillRect(x,y+426,240,26);
          ctx.font='14px monospace';ctx.fillStyle='white';ctx.fillText('F '+f,x+10,y+444);
        }
        document.body.replaceChildren(canvas);canvas.style.cssText='position:fixed;top:0;left:0;background:white';
      },product?[0,20,39,40,82,110,121,125,126,127,130,146,171,194,239]:
                [0,9,18,59,60,71,84,93,101,102,179,180,190,218,269]);
      await page.setViewportSize({width:1200,height:1356});await page.screenshot({path:path.join(dir,name+'-review.png')});
    }
    await page.close();
   }
  }
 } finally {await browser.close();}
 fs.writeFileSync(path.join(dir,'playback.json'),JSON.stringify(records,null,2));
 console.log(records);
}
run().catch(e=>{console.error(e);process.exitCode=1;});
