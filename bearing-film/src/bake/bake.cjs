// Bake the Three.js plate frame by frame with headless Chromium (SwiftShader is fine).
// node bake.cjs --stills 0,2.3,9.5 --out dir        -> PNG stills
// node bake.cjs --frames 0-914 --workers 2 --out dir -> PNG sequence (frame_%05d.png)
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith("--") ? a.concat([[v.slice(2), arr[i + 1]]]) : a), []));
const out = path.resolve(args.out || "frames");
fs.mkdirSync(out, { recursive: true });
const FPS = 30;

async function worker(list, id) {
  const browser = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on("pageerror", (e) => console.log(`[w${id}] pageerror`, e.message));
  page.on("console", (m) => { if (m.type() === "error") console.log(`[w${id}]`, m.text()); });
  await page.goto("file://" + path.join(__dirname, "world.html"));
  await page.waitForFunction(() => window.__plateReady, null, { timeout: 600000 });
  const canvas = page.locator("#plate");
  let n = 0;
  const t0 = Date.now();
  for (const item of list) {
    await page.evaluate((t) => window.renderAt(t), item.t);
    await canvas.screenshot({ path: path.join(out, item.name), type: "png" });
    if (++n % 25 === 0) console.log(`[w${id}] ${n}/${list.length}  ${((Date.now() - t0) / n).toFixed(0)} ms/frame`);
  }
  await browser.close();
}

(async () => {
  let items = [];
  if (args.stills) {
    items = args.stills.split(",").map((s) => ({ t: parseFloat(s), name: `still_${parseFloat(s).toFixed(2)}.png` }));
  } else {
    const [a, b] = (args.frames || "0-914").split("-").map(Number);
    for (let f = a; f <= b; f++) {
      const name = `frame_${String(f).padStart(5, "0")}.png`;
      if (args.resume && fs.existsSync(path.join(out, name))) continue;
      items.push({ t: f / FPS, name });
    }
  }
  const W = Math.max(1, parseInt(args.workers || "1", 10));
  const lists = Array.from({ length: W }, () => []);
  // contiguous chunks keep each worker inside one scene most of the time
  const per = Math.ceil(items.length / W);
  items.forEach((it, i) => lists[Math.floor(i / per)].push(it));
  const t0 = Date.now();
  await Promise.all(lists.map((l, i) => worker(l, i)));
  console.log(`done ${items.length} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
})();
