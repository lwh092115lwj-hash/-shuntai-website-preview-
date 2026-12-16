import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";
// usage: node scripts/stills.mjs <outDir> <seconds...>   (renders half-size JPEG stills for checking)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2];
const times = process.argv.slice(3).map(Number);
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), publicDir: path.join(root, "public") });
const composition = await selectComposition({ serveUrl, id: "Poyang", browserExecutable });
for (const t of times) {
  const frame = Math.round(t * 30);
  await renderStill({ composition, serveUrl, frame, output: `${out}/s${t.toFixed(1).padStart(5, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 85, scale: 0.5, browserExecutable });
  console.log("still", t);
}
