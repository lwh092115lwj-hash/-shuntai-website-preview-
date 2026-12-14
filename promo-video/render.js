// Render the film: N headless-Chromium workers each draw a slice of frames (window.renderFrame(t))
// and pipe PNGs into their own ffmpeg; the slices are joined and muxed with out/music.wav.
//   node render.js [--vertical] [--workers 4] [--from 0] [--to 130] [--out out/film.mp4] [--crf 20]
//   --vertical renders the portrait 9:16 cut (film/vertical.html, 1080x1920) to out/film-vertical.mp4
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const TL = require('./film/timeline.js');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const WORKERS = +arg('workers', 4), FROM = +arg('from', 0), TO = +arg('to', TL.DURATION), CRF = arg('crf', '20');
const VERT = process.argv.includes('--vertical');
const OUT = path.resolve(__dirname, arg('out', VERT ? 'out/film-vertical.mp4' : 'out/film.mp4'));
const TMP = path.resolve(__dirname, 'out', VERT ? 'segments-v' : 'segments');
const [W, H] = VERT ? [1080, 1920] : [1920, 1080], FPS = TL.FPS;
const F0 = Math.round(FROM * FPS), F1 = Math.round(TO * FPS);

async function worker(k, f0, f1, browser) {
  const file = path.join(TMP, `seg${k}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF, '-pix_fmt', 'yuv420p',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', (c) => (c ? rej(new Error('ffmpeg ' + c)) : res(file))));
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.log(`[w${k}] pageerror`, e.message));
  await page.goto('file://' + path.resolve(__dirname, 'film', VERT ? 'vertical.html' : 'index.html'));
  await page.evaluate(() => window.filmReady);
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    await page.evaluate((t) => window.renderFrame(t), f / FPS);
    const png = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - f0) % 150 === 0) console.log(`[w${k}] frame ${f - f0}/${f1 - f0}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await page.close();
  return done;
}

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--force-color-profile=srgb', '--disable-lcd-text'] });
  const per = Math.ceil((F1 - F0) / WORKERS), jobs = [];
  for (let k = 0; k < WORKERS; k++) {
    const a = F0 + k * per, b = Math.min(F1, a + per);
    if (a < b) jobs.push(worker(k, a, b, browser));
  }
  const segs = await Promise.all(jobs);
  await browser.close();
  const list = path.join(TMP, 'list.txt');
  fs.writeFileSync(list, segs.map((s) => `file '${s}'`).join('\n'));
  const wav = path.resolve(__dirname, 'out', 'music.wav');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
    '-ss', String(FROM), '-t', String(TO - FROM), '-i', wav,
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
    '-movflags', '+faststart', '-shortest', OUT], { stdio: 'inherit' });
  console.log('wrote', OUT);
})();
