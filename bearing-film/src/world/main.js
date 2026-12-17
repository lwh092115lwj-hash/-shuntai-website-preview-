// The 3D plate: one renderer, one scene per world, cut by film time. renderAt(t) is pure in t.
import * as THREE from "three";
import { createPipeline, FPS } from "./core.js";
import { studioDark, studioRed, studioWhite } from "./env.js";
import { makeMaterials } from "./bearing.js";
import { sceneBearing } from "./sceneBearing.js";
import { sceneGrind } from "./sceneGrind.js";
import { sceneMeasure } from "./sceneMeasure.js";
import { sceneAssembly } from "./sceneAssembly.js";
import { sceneWind } from "./sceneWind.js";
import { sceneHero } from "./sceneHero.js";

export const DURATION = 30.5;

const canvas = document.getElementById("plate");
const { renderer, renderSub, finish } = createPipeline(canvas);

const dark = studioDark(renderer);
const red = studioRed(renderer);
const white = studioWhite(renderer);
const mats = makeMaterials();

const darkFront = studioDark(renderer, { front: true });
const A = sceneBearing({ env: dark, envFront: darkFront, mats });
const B = sceneGrind({ env: dark, mats });
const C = sceneMeasure({ env: dark, mats });
const D = sceneAssembly({ env: white, mats });
const E = sceneWind({ renderer, mats });
const G = sceneHero({ env: red, mats });
const black = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), update: () => ({ fade: 1, fadeColor: "#000000", grain: 0 }) };
black.scene.background = new THREE.Color(0, 0, 0);

const SHOTS = [
  [0, 8, A],
  [8, 11, B],
  [11, 14, C],
  [14, 17, D],
  [17, 20, E],
  [20, 22, A],
  [22, 26, G],
  [26, 99, black],
];

function shotAt(t) {
  for (const s of SHOTS) if (t >= s[0] && t < s[1]) return s[2];
  return black;
}

// motion blur: sub-frames over a 180-degree shutter where things move fast
const SHUTTER = 0.5;
const BLUR = [
  [1.9, 3.6, 5],
  [5.2, 6.0, 5],
  [6.0, 8.0, 4],
  [8.0, 11.0, 3],
  [16.0, 17.0, 5],
  [17.0, 18.8, 5],
  [20.0, 21.75, 4],
  [24.9, 26.0, 5],
];
function samplesAt(t) {
  for (const b of BLUR) if (t >= b[0] && t < b[1]) return b[2];
  return 1;
}
function rangeOf(t) {
  for (const s of SHOTS) if (t >= s[0] && t < s[1]) return s;
  return SHOTS[SHOTS.length - 1];
}

// three.js binds a material's environment rotation to the scene that last compiled it, and the
// dark-studio scenes share one environment texture (no recompile on switch). Re-bind on every
// scene change so each scene's environmentRotation is the one in effect, whatever the frame order.
let lastScene = null;
function bindScene(scene) {
  if (scene === lastScene) return;
  lastScene = scene;
  scene.traverse((o) => {
    if (!o.material) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.needsUpdate = true;
  });
}

let last = -1;
export function renderAt(t) {
  const frame = Math.round(t * FPS);
  if (frame === last) return;
  last = frame;
  const [s0, s1, shot] = rangeOf(t);
  const n = samplesAt(t);
  let post = {};
  // montage cuts every 0.5 s inside S3: keep sub-frames inside the current cut
  let lo = s0, hi = s1;
  if (t >= 6.0 && t < 8.0) {
    lo = 6.0 + Math.floor((t - 6.0) / 0.5) * 0.5;
    hi = lo + 0.5;
  }
  for (let k = 0; k < n; k++) {
    const ts = n === 1 ? t : Math.min(hi - 1e-4, Math.max(lo, t + ((k + 0.5) / n - 0.5) * (SHUTTER / FPS)));
    const p = shot.update(ts) || {};
    bindScene(shot.scene);
    if (k === 0 || Math.abs(ts - t) < 1e-9) post = p;
    renderSub(shot.scene, shot.camera, p, k, n);
  }
  finish(post, frame);
}

// warm every scene once so shader compiles happen at load, not inside a seek
const warm = [0.5, 9.0, 12.0, 15.5, 18.5, 21.0, 23.0, 27.0];
for (const t of warm) renderAt(t);
last = -1;
const gl = renderer.getContext();
const px = new Uint8Array(4);
gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);

window.renderAt = (t) => {
  renderAt(t);
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return true;
};
window.__dbg = { mats, A, B, C, D, E, G, THREE, BLUR, renderer, force: (t) => { last = -1; renderAt(t); } };
window.__plateReady = true;
