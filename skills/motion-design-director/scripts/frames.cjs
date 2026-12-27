// Offline, random-access Canvas -> PNG or lossless PNG pipe -> AVC.
const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {chromium} = require(require.resolve('playwright',{paths:[process.cwd(),__dirname]}));
const [file, output, index] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(file,'utf8'));
const wave = path.join(path.dirname(file),'mix.wav');

async function main(){
  const browser = await chromium.launch({executablePath:process.env.CHROME||undefined, headless:true});
  let job;
  try {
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
      const c=cv.getContext('2d');
      c.font='700 70px "'+required+'", Arial';
      if (c.measureText('مَسار التجربة').width<100) throw Error('Check Arabic coverage');
      for(const s of p.scenes){
        if(s.script.length>95 || s.script.split(/\s+/).some(w=>c.measureText(w).width>760))
          throw Error(s.beatId+' · Reflow the long line before rendering');
      }
    },data);
    const capture=async i=>Buffer.from(await page.evaluate(i=>{
      MDD.draw(surface,plan,i);
      return surface.toDataURL('image/png').split(',')[1];
    },i),'base64');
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
    await browser.close();
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
