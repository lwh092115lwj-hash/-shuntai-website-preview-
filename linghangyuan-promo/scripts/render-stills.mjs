import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const root = process.argv[2];
const out = process.argv[3];
const frames = process.argv[4].split(',').map(Number);
const scale = Number(process.argv[5] ?? 0.5);
const compId = process.argv[6] ?? 'LinghangyuanPromo';
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public'), rspack: true});
const composition = await selectComposition({serveUrl, id: compId, browserExecutable});
for (const frame of frames) {
  await renderStill({serveUrl, composition, frame, output: `${out}/f${String(frame).padStart(4,'0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, scale, browserExecutable});
  console.log('done', frame);
}
