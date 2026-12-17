// Scene C — 测量 MEASURING: ring on a granite rotary table, red-ruby probe, roundness trace.
import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { outerRingMesh } from "./bearing.js";
import { frameAt, v3 } from "./frame.js";
import { mulberry32, inv, lerp, ease, makeBackdrop, spring } from "./util.js";

function graniteTexture(seed = 5) {
  const rnd = mulberry32(seed);
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d");
  g.fillStyle = "#1a1a1c";
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60000; i++) {
    const x = rnd() * 1024, y = rnd() * 1024;
    const v = rnd();
    const s = 0.6 + rnd() * 2.2;
    const l = v < 0.9 ? Math.floor(12 + rnd() * 26) : Math.floor(55 + rnd() * 60);
    g.fillStyle = `rgba(${l},${l},${l + 2},${0.25 + rnd() * 0.4})`;
    g.beginPath();
    g.arc(x, y, s, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 5);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export const roundness = (a) => 0.55 * Math.sin(3 * a + 0.4) + 0.25 * Math.sin(7 * a + 1.3) + 0.12 * Math.sin(15 * a) + 0.08 * Math.sin(31 * a + 2.0);

export function sceneMeasure({ env, mats }) {
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.8;
  const camera = new THREE.PerspectiveCamera(26, 1920 / 1080, 0.05, 400);
  const bg = makeBackdrop(camera, { center: "#141416", edge: "#030304", cx: 0.5, cy: 0.7, radius: 1.0 });
  scene.add(bg);

  const granite = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: graniteTexture(), roughness: 0.42, metalness: 0.0 }));
  granite.rotation.x = -Math.PI / 2;
  scene.add(granite);
  // rotary table platen
  const platen = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 0.3, 160), new THREE.MeshPhysicalMaterial({ color: "#8d9097", metalness: 1, roughness: 0.28 }));
  platen.position.y = 0.15;
  scene.add(platen);

  const spot = new THREE.SpotLight(new THREE.Color("#fff3e4"), 900, 60, 0.42, 1.0, 2);
  spot.position.set(-6, 18, 8);
  spot.target.position.set(0, 0, 0);
  scene.add(spot, spot.target);

  const ringPivot = new THREE.Group();
  ringPivot.position.y = 0.3 + 0.9;
  const ring = outerRingMesh(mats, true);
  ringPivot.add(ring);
  scene.add(ringPivot);

  // roundness trace, in ring-local coordinates on the top face
  const N = 720;
  const R0 = 3.69, AMP = 0.075;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const a = Math.PI + (i / N) * Math.PI * 2;
    const r = R0 + AMP * roundness(a);
    pts.push(Math.cos(a) * r, 0.915, Math.sin(a) * r);
  }
  const lgeo = new LineGeometry();
  lgeo.setPositions(pts);
  const lmat = new LineMaterial({ color: new THREE.Color(2.2, 0.05, 0.12), linewidth: 3.2, worldUnits: false });
  lmat.resolution.set(1920, 1080);
  const trace = new Line2(lgeo, lmat);
  trace.frustumCulled = false;
  ringPivot.add(trace);
  // faint reference circle
  const refPts = [];
  for (let i = 0; i <= 360; i++) {
    const a = (i / 360) * Math.PI * 2;
    refPts.push(Math.cos(a) * R0, 0.912, Math.sin(a) * R0);
  }
  const rgeo = new LineGeometry();
  rgeo.setPositions(refPts);
  const rmat = new LineMaterial({ color: new THREE.Color(0.55, 0.55, 0.58), linewidth: 1.0, worldUnits: false, transparent: true, opacity: 0.55 });
  rmat.resolution.set(1920, 1080);
  const refc = new Line2(rgeo, rmat);
  ringPivot.add(refc);

  // probe
  const probe = new THREE.Group();
  const chrome = new THREE.MeshPhysicalMaterial({ color: "#dfe2e6", metalness: 1, roughness: 0.12 });
  const darkSteel = new THREE.MeshPhysicalMaterial({ color: "#5d6066", metalness: 1, roughness: 0.25 });
  const ruby = new THREE.Mesh(new THREE.SphereGeometry(0.24, 64, 48), mats.red);
  probe.add(ruby);
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 3.2, 32), darkSteel);
  shank.position.y = 1.6;
  probe.add(shank);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.7, 48), chrome);
  collar.position.y = 3.5;
  probe.add(collar);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 3.0, 64), chrome);
  body.position.y = 5.3;
  probe.add(body);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.18, 64), new THREE.MeshStandardMaterial({ color: "#111", roughness: 0.5 }));
  band.position.y = 4.4;
  probe.add(band);
  const body2 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 6, 64), darkSteel);
  body2.position.y = 9.8;
  probe.add(body2);
  scene.add(probe);

  const RX = -(3.36 - 0.24); // contact x
  const Y = 0.3 + 0.9 + 0.66;

  function update(t) {
    const lt = t - 11.0;
    // descend, then step sideways into contact at 11.70
    const d = ease.out4(inv(0.0, 0.5, lt));
    const s = spring(Math.max(0, lt - 0.5), 0.85, 22);
    probe.position.set(lerp(RX + 0.42, RX, Math.min(1, s)), lerp(Y + 4.2, Y, d), 0);
    const p = ease.inOut2(inv(0.75, 2.45, lt));
    ringPivot.rotation.y = p * Math.PI * 2;
    lgeo.instanceCount = Math.max(0, Math.floor(p * N));
    trace.visible = p > 0.0005;
    scene.environmentRotation.set(0, 0.8 + lt * 0.25, 0);
    const u = ease.inOut2(inv(0, 3.0, lt));
    frameAt(camera, v3(-2.2, 1.7, 0.3), v3(0.5, 0.72, 0.95).normalize(), lerp(15.5, 13.2, u), 0.16, -0.12, 26, 0.02);
    return {
      dof: { focus: camera.position.distanceTo(probe.position), aperture: 0.0018, maxblur: 0.01 },
      bloom: 0.25,
      bloomThreshold: 1.6,
      grain: 0.035,
      vignette: 0.4,
    };
  }

  return { scene, camera, update };
}
