// node snap.js out_dir [--v] t1 t2 ...  → JPEG stills of given seconds (for review); --v = portrait cut
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  let [out, ...ts] = process.argv.slice(2);
  const vert = ts[0] === '--v'; if (vert) ts = ts.slice(1);
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: vert ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.goto('file://' + path.resolve(__dirname, vert ? 'vertical.html' : 'index.html'));
  await page.evaluate(() => window.filmReady);
  for (const t of ts) {
    await page.evaluate((t) => window.renderFrame(t), +t);
    await page.screenshot({ path: path.join(out, `t${String(t).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 85 });
  }
  await browser.close();
})();
