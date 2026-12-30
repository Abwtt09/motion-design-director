// Offline, random-access Canvas -> PNG or lossless PNG pipe -> AVC.
const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const [file, output, index, backend='browser'] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(file,'utf8'));
const wave = path.join(path.dirname(file),'mix.wav');

// Called in both environments. Keep this function self-contained for page.evaluate.
function checkText(){
  const {surface:cv,plan:p}=window;
  const required=p.design.font;
  const c=cv.getContext('2d');
  c.font='700 70px "'+required+'", Arial';
  if (c.measureText('مَسار التجربة').width<100) throw Error('Check Arabic coverage');
  for(const s of p.scenes){
    if(p.kind!=='story' && s.intent==='result'){
      c.font='700 40px "'+required+'", Arial, sans-serif';
      if(c.measureText(s.script).width>365) throw Error(s.beatId+' · Shorten the call to action');
      c.font='700 70px "'+required+'", Arial';
    }
    if(s.script.length>95 || s.script.split(/\s+/).some(w=>c.measureText(w).width>760))
      throw Error(s.beatId+' · Reflow the long line before rendering');
  }
}

function nodeCapture(){
  const {createCanvas,Path2D,GlobalFonts}=require(require.resolve('@napi-rs/canvas',{paths:[process.cwd(),__dirname]}));
  // Expose only the drawing globals needed by the bundled engine in this child process.
  globalThis.window={};
  globalThis.Path2D=Path2D;
  require('../studio/engine.js');
  const p=window.plan=window.MDD.validate(data);
  const font=p.design.font;
  if(!GlobalFonts.has(font)){
    if(font!=='Arial'||p.design.status!=='provisional'||p.brand.font||
       !GlobalFonts.has('DejaVu Sans')||!GlobalFonts.setAlias('DejaVu Sans','Arial'))
      throw Error('Missing typeface '+font);
    console.warn('Provisional preview: using DejaVu Sans in place of missing Arial.');
  }
  const surface=window.surface=createCanvas(p.width,p.height);
  checkText();
  return i=>{
    window.MDD.draw(surface,p,i);
    return surface.toBuffer('image/png');
  };
}

async function browserCapture(browser){
  const page = await browser.newPage({offline:true});
  await page.addScriptTag({path:path.join(__dirname,'../studio/engine.js')});
  await page.evaluate(async p=>{
    window.plan=MDD.validate(p);
    const cv=window.surface=document.createElement('canvas');
    cv.width=p.width;cv.height=p.height;
    const required=p.design.font;
    for (const weight of [400,700]){
      const local=new FontFace(required, 'local("'+required+(weight===700?' Bold':'')+'")',{weight:String(weight)});
      try {document.fonts.add(await local.load());} catch {
        if(required!=='Arial')throw Error('Missing typeface '+required);
      }
    }
    await document.fonts.ready;
  },data);
  await page.evaluate(checkText);
  return async i=>Buffer.from(await page.evaluate(i=>{
    MDD.draw(surface,plan,i);
    return surface.toDataURL('image/png').split(',')[1];
  },i),'base64');
}

async function main(){
  let job,browser,capture;
  try {
    if(backend==='node'){
      capture=nodeCapture();
    }else if(backend==='browser'){
      const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),__dirname]}));
      browser=await chromium.launch({executablePath:process.env.CHROME||undefined, headless:true});
      capture=await browserCapture(browser);
    }else throw Error('Unsupported canvas backend');
    if(Number(index)>=0){
      fs.writeFileSync(output,await capture(Number(index)),{flag:'wx'});
      return;
    }
    const args=['-loglevel','error','-nostdin','-n','-f','image2pipe','-framerate',data.fps.num+'/'+data.fps.den,
      '-vcodec','png','-i','pipe:0'];
    if(fs.existsSync(wave))args.push('-i',wave,'-c:a','aac','-b:a','160k');
    else args.push('-an');
    args.push('-c:v','libx264','-threads','4','-pix_fmt','yuv420p','-preset','fast','-crf','15',
      '-movflags','+faststart',output);
    job=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit'],windowsHide:true});
    const closed=once(job,'close');
    let failure;
    job.stdin.on('error',err=>{failure=err;});
    for(let f=0;f<data.durationFrames;f++){
      const png=await capture(f);
      if(failure||job.exitCode!==null)throw failure||Error('Encoder stopped');
      if(!job.stdin.write(png))await once(job.stdin,'drain');
    }
    job.stdin.end();
    if((await closed)[0]!==0)throw Error('FFmpeg rejected stream');
  } finally {
    if(job && job.exitCode===null)job.kill();
    if(browser)await browser.close();
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
