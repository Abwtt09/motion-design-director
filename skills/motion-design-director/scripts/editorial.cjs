// Offline rendering for the Arabic editorial study. Node 18+, FFmpeg, optional Python 3.
const fs = require('node:fs');
const path = require('node:path');
const {spawn, spawnSync} = require('node:child_process');
const {once} = require('node:events');
const {pipeline} = require('node:stream/promises');
const {parseArgs} = require('node:util');
const scene = require('../studio/editorial.js');

function writeEffects(wave) {
  const cues = scene.cues.map(([eventFrame, effect, gain, tail]) => ({
    eventFrame, source: 'synth:' + effect, gain, tail, bus: 'fx', transientOffset: 0, trim: 0
  }));
  const plan = {fps: {num: scene.fps, den: 1}, durationFrames: scene.frames, cues};
  const python = process.platform === 'win32' ? 'python' : 'python3';
  const code = 'import json,sys\nfrom foley import write_mix\nwrite_mix(json.load(sys.stdin),sys.argv[1])';
  const mix = spawnSync(python, ['-B', '-c', code, wave], {
    cwd: __dirname, input: JSON.stringify(plan), stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true
  });
  if (mix.error) throw mix.error;
  if (mix.status !== 0) throw Error('Failed to render effects');
}

async function main() {
  const {values, positionals} = parseArgs({allowPositionals: true, options: {
    side: {type: 'string', default: '20'}, draft: {type: 'boolean'}, silent: {type: 'boolean'}
  }});
  const side = Number(values.side);
  if (positionals.length !== 1 || !/\.mp4$/i.test(positionals[0]) ||
      !/^\d+$/.test(values.side) || side < 10 || side > 50 || side % 2) {
    throw Error('Usage: node scripts/editorial.cjs output.mp4 [--side EVEN_10_TO_50] [--draft] [--silent]');
  }
  const output = path.resolve(positionals[0]);
  if (fs.existsSync(output)) throw Error('Choose a new MP4 path');
  const {createCanvas} = require(require.resolve('@napi-rs/canvas', {paths: [process.cwd(), __dirname]}));
  const canvas = values.draft ? createCanvas(540, 960) : createCanvas(1080, 1920);
  function* frames() {
    for (let frame = 0; frame < scene.frames; frame++) {
      scene.draw(canvas, frame, {side});
      yield canvas.data();
    }
  }
  const temp = fs.mkdtempSync(path.join(path.dirname(output), '.editorial-'));
  const movie = path.join(temp, 'study.mp4');
  let job;
  try {
    const args = ['-nostdin', '-n', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba',
      '-s', canvas.width + 'x' + canvas.height, '-framerate', String(scene.fps), '-i', 'pipe:0'];
    if (values.silent) args.push('-an');
    else {
      const wave = path.join(temp, 'fx.wav');
      writeEffects(wave);
      args.push('-i', wave, '-c:a', 'aac', '-b:a', '160k');
    }
    args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-threads', '4', '-preset', 'fast',
      '-crf', '15', '-movflags', '+faststart', movie);
    job = spawn('ffmpeg', args, {stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true});
    const [[status]] = await Promise.all([once(job, 'close'), pipeline(frames(), job.stdin)]);
    if (status !== 0) throw Error('FFmpeg failed');
    fs.copyFileSync(movie, output, fs.constants.COPYFILE_EXCL);
  } finally {
    if (job && job.exitCode === null) job.kill();
    fs.rmSync(temp, {recursive: true, force: true});
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
