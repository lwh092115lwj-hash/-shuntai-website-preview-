// Scene B — 打磨 GRINDING: a ring on the spindle, an abrasive wheel, a fan of sparks.
import * as THREE from "three";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { outerRingMesh } from "./bearing.js";
import { frameAt, v3 } from "./frame.js";
import { mulberry32, inv, lerp, ease, makeBackdrop, radialTexture, clamp } from "./util.js";

function abrasiveTexture(seed = 3) {
  const rnd = mulberry32(seed);
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#4a4643";
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 90000; i++) {
    const x = rnd() * c.width, y = rnd() * c.height;
    const v = Math.floor(30 + rnd() * 140);
    const a = 0.25 + rnd() * 0.6;
    g.fillStyle = `rgba(${v},${v - 4},${v - 8},${a})`;
    const s = 1 + rnd() * 2.6;
    g.fillRect(x, y, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function sceneGrind({ env, mats }) {
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.9;
  const camera = new THREE.PerspectiveCamera(28, 1920 / 1080, 0.05, 400);
  const bg = makeBackdrop(camera, { center: "#170d07", edge: "#030202", cx: 0.62, cy: 0.6, radius: 0.9 });
  scene.add(bg);

  // ring: axis along Z
  const ringPivot = new THREE.Group();
  const ring = outerRingMesh(mats, true);
  ring.rotation.x = Math.PI / 2;
  ringPivot.add(ring);
  scene.add(ringPivot);
  // spindle / mandrel through the bore
  const mandrel = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 3.0, 96), new THREE.MeshPhysicalMaterial({ color: "#2b2c2f", metalness: 1, roughness: 0.35 }));
  mandrel.rotation.x = Math.PI / 2;
  mandrel.position.z = -1.0;
  scene.add(mandrel);

  // grinding wheel
  const dir = v3(Math.cos(0.87), Math.sin(0.87), 0);
  const RW = 3.4;
  const wheelPivot = new THREE.Group();
  wheelPivot.position.copy(dir).multiplyScalar(4.0 + RW);
  const abr = abrasiveTexture();
  abr.repeat.set(3, 1);
  const wheelMat = new THREE.MeshStandardMaterial({ map: abr, roughness: 0.9, metalness: 0.0, color: "#b5b0a8" });
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(RW, RW, 1.5, 160, 1), wheelMat);
  wheel.rotation.x = Math.PI / 2;
  wheelPivot.add(wheel);
  const flange = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 1.75, 96), new THREE.MeshPhysicalMaterial({ color: "#c9ccd2", metalness: 1, roughness: 0.18 }));
  flange.rotation.x = Math.PI / 2;
  wheelPivot.add(flange);
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.1, 6), new THREE.MeshPhysicalMaterial({ color: "#9a9da3", metalness: 1, roughness: 0.25 }));
  nut.rotation.x = Math.PI / 2;
  wheelPivot.add(nut);
  scene.add(wheelPivot);

  // contact point, glow, warm light
  const P = dir.clone().multiplyScalar(4.02);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTexture("rgba(255,255,255,1)", "rgba(255,255,255,0)"), color: new THREE.Color(1.3, 0.68, 0.28), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.position.copy(P).add(v3(0, 0, 0.6));
  glow.scale.setScalar(0.45);
  scene.add(glow);
  const rim = new THREE.DirectionalLight(new THREE.Color("#cfe0ff"), 2.2);
  rim.position.set(-6, 10, -8);
  scene.add(rim);
  const key = new THREE.DirectionalLight(new THREE.Color("#fff2e6"), 1.4);
  key.position.set(8, 6, 10);
  scene.add(key);
  const hot = new THREE.PointLight(new THREE.Color("#ff8a3a"), 60, 30, 2);
  hot.position.copy(P).add(v3(0.4, -0.3, 1.2));
  scene.add(hot);

  // sparks
  const MAXS = 5600;
  const pos = new Float32Array(MAXS * 6);
  const col = new Float32Array(MAXS * 6);
  const sgeo = new LineSegmentsGeometry();
  sgeo.setPositions(pos);
  sgeo.setColors(col);
  const smat = new LineMaterial({ linewidth: 1.7, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, worldUnits: false });
  smat.resolution.set(1920, 1080);
  const sparks = new LineSegments2(sgeo, smat);
  sparks.frustumCulled = false;
  scene.add(sparks);

  const RATE = 3000; // sparks per second
  const T0 = 6.5; // emission starts before the shot so the fan is full at the cut
  const base = v3(0.84, -0.5, 0.28).normalize();
  const tang = v3(-0.62, -0.77, 0).normalize(); // spread axis in plane
  const G = v3(0, -11, 0);
  const tmp = v3(0, 0, 0);

  function sparkPos(i, tau, out) {
    const r = mulberry32(i * 7919 + 17);
    const sp = 9 + r() * 17;
    const a1 = (r() - 0.5) * 0.55, a2 = (r() - 0.5) * 0.7;
    const d = base.clone().addScaledVector(tang, a1).add(v3(0, 0, a2)).normalize();
    const k = 0.5 + r() * 0.6;
    const e = (1 - Math.exp(-k * tau)) / k;
    out.copy(P).addScaledVector(d, sp * e).addScaledVector(G, (tau - e) / k);
    return out;
  }

  function updateSparks(t) {
    const nStart = Math.max(0, Math.floor((t - 1.1 - T0) * RATE));
    const nEnd = Math.floor((t - T0) * RATE);
    let n = 0;
    const a = v3(0, 0, 0), b = v3(0, 0, 0);
    for (let i = nStart; i <= nEnd && n < MAXS; i++) {
      const r = mulberry32(i * 31337 + 5);
      const born = T0 + i / RATE + (r() - 0.5) / RATE;
      const life = 0.35 + Math.pow(r(), 1.2) * 1.1;
      const tau = t - born;
      if (tau < 0 || tau > life) continue;
      const age = tau / life;
      sparkPos(i, tau, a);
      sparkPos(i, Math.max(0, tau - 0.045), b);
      pos.set([a.x, a.y, a.z, b.x, b.y, b.z], n * 6);
      const fade = Math.pow(1 - age, 1.4);
      const hotK = clamp(1 - age * 1.6);
      const br = 0.6 + r() * 0.9;
      const R = (12 * hotK + 8 * (1 - hotK)) * fade * br;
      const Gc = (7 * hotK + 1.7 * (1 - hotK)) * fade * br;
      const B = (2.6 * hotK + 0.15 * (1 - hotK)) * fade * br;
      col.set([R, Gc, B, R * 0.12, Gc * 0.06, B * 0.03], n * 6);
      n++;
    }
    for (let j = n * 6; j < MAXS * 6; j++) pos[j] = 0, col[j] = 0;
    sgeo.setPositions(pos);
    sgeo.setColors(col);
  }

  function update(t) {
    const lt = t - 8.0;
    ringPivot.rotation.z = -lt * 2.6;
    wheelPivot.rotation.z = lt * 9.0;
    scene.environmentRotation.set(0, 1.4 + lt * 0.3, 0);
    updateSparks(t);
    const fl = 0.85 + 0.15 * Math.sin(t * 53.0) * Math.sin(t * 31.0 + 1.0);
    hot.intensity = 38 * fl;
    glow.scale.setScalar(0.32 + 0.06 * Math.sin(t * 41.0));
    // camera: front-right, low; the fan of sparks flies past the lens
    const u = ease.inOut2(inv(0, 3.0, lt));
    const center = P.clone().add(v3(0.2, 0.2, 0));
    frameAt(camera, center, v3(0.5, -0.05, 1).normalize(), lerp(16.5, 14.0, u), -0.26, 0.1, 34, 0.04);
    return {
      dof: { focus: camera.position.distanceTo(P), aperture: 0.0022, maxblur: 0.012 },
      bloom: 0.32,
      bloomRadius: 0.2,
      bloomThreshold: 3.5,
      grain: 0.04,
      vignette: 0.38,
    };
  }

  return { scene, camera, update };
}
