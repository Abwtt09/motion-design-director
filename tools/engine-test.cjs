/* Optional integration test for BOTH generated projects. Only execute trusted demo code.
 * node tools/engine-test.cjs build/engines build/seek-report [--remotion|--movie]
 * NODE_PATH can supply existing local dependencies. No installation or network fetches.
 */
'use strict';
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const {PNG} = require('pngjs');

const [input, output, flag] = process.argv.slice(2);
assert(input && output && (!flag || ['--remotion', '--movie'].includes(flag)), 'Expected adapters directory and new report directory');
const base = path.resolve(input), report = path.resolve(output);
const shell = process.env.MDD_HEADLESS_SHELL || chromium.executablePath();
assert(fs.existsSync(shell), 'Choose an installed browser with MDD_HEADLESS_SHELL');
const results = {
  hyperframes: 'Canvas hf-seek event contract in Chromium. CLI/runtime not exercised.',
  remotion: 'Not requested',
  tolerance: 'State exact. Between renders <=0.2% of pixels over 24 RGB levels, mean channel error <=0.2.',
  frames: [],
};
const samples = new Map();

function compare(first, second) {
  const a = PNG.sync.read(first), b = PNG.sync.read(second);
  assert.equal(a.width, b.width);
  assert.equal(a.height, b.height);
  let sum = 0, over = 0;
  for (let j = 0; j < a.data.length; j += 4) {
    let peak = 0;
    for (let c = 0; c < 3; c++) {
      const error = Math.abs(a.data[j + c] - b.data[j + c]);
      peak = Math.max(peak, error);
      sum += error;
    }
    if (peak > 24) over++;
  }
  return {over24: over / (a.width * a.height), meanError: sum / (a.width * a.height * 3)};
}

async function canvas() {
  const browser = await chromium.launch({executablePath: shell, headless: true});
  try {
    const page = await browser.newPage();
    const issues = [];
    page.on('pageerror', err => issues.push(err.message));
    page.on('requestfailed', req => issues.push(req.url()));
    await page.route(/^https?:/, r => r.abort());
    await page.goto(pathToFileURL(path.join(base, 'hyperframes', 'index.html')).href);
    await page.evaluate(() => window.motionReady);
    const plan = await page.evaluate(() => window.INITIAL_PLAN);
    results.chrome = browser.version();
    const last = plan.durationFrames - 1;
    const picks = new Set([0, last, Math.max(0, last - 1)]);
    for (const {range, motion} of plan.scenes) {
      const start = range.inFrame;
      const settle = motion.settleFrame;
      for (const f of [start, start + 10, start + 11, Math.floor((start + settle) / 2),
        settle - 1, settle, settle + 1, range.outFrameExclusive - 1]) {
        if (0 <= f && f <= last) picks.add(f);
      }
    }
    const frames = [...picks].sort((a, b) => a - b);
    const event = plan.scenes.find(s => s.intent === 'assignment')?.motion.settleFrame
      ?? plan.scenes[0].motion.settleFrame;
    results.reverse = [event, 0, last, event];
    for (const f of [...frames, ...results.reverse]) {
      const {state, png, direct} = await page.evaluate(frame => {
        const p = window.INITIAL_PLAN;
        const time = frame * p.fps.den / p.fps.num;
        window.dispatchEvent(new CustomEvent('hf-seek', {detail: {time}}));
        const canvas = document.getElementById('stage');
        if (Number(canvas.dataset.frame) !== frame) throw Error('Wrong seek at ' + frame);
        const reference = document.createElement('canvas');
        reference.width = p.width;
        reference.height = p.height;
        const state = window.MDD.draw(reference, p, frame);
        return {state, png: canvas.toDataURL(), direct: reference.toDataURL()};
      }, f);
      const buf = Buffer.from(png.split(',')[1], 'base64');
      const raw = Buffer.from(direct.split(',')[1], 'base64');
      assert.equal(compare(buf, raw).meanError, 0, 'Canvas seek vs direct draw at ' + f);
      if (samples.has(f)) {
        assert.deepEqual(samples.get(f).state, state);
        assert.equal(compare(samples.get(f).buf, buf).meanError, 0, 'Reverse seek at ' + f);
      } else {
        const {scene, ...values} = state;
        const row = {id: scene.beatId, choice: scene.selectedOptionId, ...values};
        samples.set(f, {state, buf, row});
        results.frames.push(row);
        fs.writeFileSync(path.join(report, 'canvas-' + f + '.png'), buf);
      }
    }
    assert.deepEqual(issues, []);
    if (plan.projectId === 'masar') {
      assert.equal(samples.get(event - 1).state.changed, false);
      assert.equal(samples.get(event).state.changed, true);
      for (const {state} of samples.values()) {
        assert.equal(state.ticket, plan.facts.find(item => item.id === 'ticket').value);
      }
    }
    return plan;
  } finally {
    await browser.close();
  }
}

async function remotion(plan) {
  const {bundle} = require('@remotion/bundler');
  const {openBrowser, selectComposition, renderFrames} = require('@remotion/renderer');
  const rootDir = path.join(base, 'remotion');
  const serveUrl = await bundle({
    rootDir, entryPoint: path.join(rootDir, 'index.jsx'), enableCaching: false,
    outDir: path.join(report, 'bundle'), askAIEnabled: false,
  });
  const settings = {
    browserExecutable: shell, onBrowserDownload: () => { throw Error('Offline test needs Remotion’s cached browser'); },
  };
  const browser = await openBrowser('chrome', settings);
  try {
    const shared = {binariesDirectory: process.env.MDD_BINS, ...settings, serveUrl, puppeteerInstance: browser, inputProps: {trace: true}};
    const composition = await selectComposition({...shared, id: 'Motion'});
    assert.equal(composition.durationInFrames, plan.durationFrames);
    assert.equal(composition.width, plan.width);
    assert.equal(composition.height, plan.height);
    assert.equal(composition.fps, plan.fps.num / plan.fps.den);
    if (flag === '--movie') {
      const folder = path.join(report, 'frames');
      fs.mkdirSync(folder);
      console.log('Rendering', plan.durationFrames, 'frames');
      await renderFrames({
        ...shared, composition, inputProps: {trace: false}, imageFormat: 'png', outputDir: null,
        concurrency: 2, onStart: () => {}, onFrameUpdate: () => {},
        onFrameBuffer: (png, f) => {
          fs.writeFileSync(path.join(folder, f + '.png'), png, {flag: 'wx'});
        },
      });
      assert.equal(fs.readdirSync(folder).length, plan.durationFrames);
      const fps = plan.fps.num + '/' + plan.fps.den;
      const mix = plan.cues.length ? ['-i', path.join(rootDir, 'public', 'mix.wav'), '-c:a', 'aac', '-b:a', '192k'] : ['-an'];
      execFileSync(process.env.MDD_FFMPEG || 'ffmpeg', [
        '-nostdin', '-loglevel', 'error', '-n', '-framerate', fps, '-i', path.join(folder, '%d.png'),
        ...mix, '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart', path.join(report, 'remotion.mp4'),
      ]);
      results.video = {frames: plan.durationFrames, fps, audio: Boolean(plan.cues.length)};
    }
    // Remotion sorts frames in one request. Repeat independent requests in reverse order.
    for (const frames of [[...samples.keys()], ...results.reverse.map(f => [f])]) {
      console.log('Seeking', frames);
      const trace = new Map(), images = new Map();
      await renderFrames({
        ...shared, composition, imageFormat: 'png', frames, outputDir: null, concurrency: 1,
        onStart: () => {}, onFrameUpdate: () => {},
        onFrameBuffer: (buffer, frame) => { images.set(frame, buffer); },
        onBrowserLog: ({text}) => {
          if (text.startsWith('MDD ')) {
            const state = JSON.parse(text.slice(4));
            trace.set(state.frame, state);
          }
        },
      });
      for (const f of frames) {
        const {state, buf, row} = samples.get(f);
        assert.deepEqual(trace.get(f), state, 'Remotion state at ' + f);
        const frame = images.get(f);
        assert(frame, 'Missing Remotion frame ' + f);
        const file = path.join(report, 'remotion-' + f + '.png');
        if (row.remotion) {
          assert.equal(compare(fs.readFileSync(file), frame).meanError, 0, 'Repeat draw at ' + f);
        } else {
          fs.writeFileSync(file, frame);
          row.remotion = compare(buf, frame);
          assert(row.remotion.over24 <= 0.002 && row.remotion.meanError <= 0.2,
            'Inspect frame ' + f + ' ' + JSON.stringify(row.remotion));
        }
      }
    }
    results.remotion = require('remotion').VERSION;
  } finally {
    // Remotion 4's Windows shutdown uses taskkill, which may never return
    // inside a restricted job. Ask just this disposable renderer to quit first.
    if (process.platform === 'win32' && browser.connection?.send) {
      await browser.connection.send('Browser.close').catch(() => {});
      // Let the child exit before running the renderer's synchronous cleanup.
      await new Promise(resolve => setTimeout(resolve, 600));
    }
    await browser.close({silent: true});
  }
}

async function main() {
  fs.mkdirSync(report);
  const plan = await canvas();
  if (flag) await remotion(plan);
  fs.writeFileSync(path.join(report, 'seek.json'), JSON.stringify(results, null, 2) + '\n');
  console.log(samples.size, 'frames and', results.reverse.length, 'repeat seeks.', results.hyperframes, results.remotion);
}
main().catch(err => {console.error(err); process.exitCode = 1;});
