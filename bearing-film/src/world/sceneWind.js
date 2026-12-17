// Scene E — 转动 IN MOTION: an offshore wind farm at dusk; the red nose cone is where the dot lands.
import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { Water } from "three/examples/jsm/objects/Water.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { frameAt, v3 } from "./frame.js";
import { mulberry32, inv, lerp, ease, radialTexture } from "./util.js";

function waterNormals(seed = 9, S = 512) {
  const rnd = mulberry32(seed);
  const waves = [];
  for (let k = 0; k < 64; k++) {
    const ang = rnd() * Math.PI * 2;
    const mag = 5 + Math.pow(rnd(), 1.6) * 46;
    const fx = Math.round(Math.cos(ang) * mag), fy = Math.round(Math.sin(ang) * mag);
    if (!fx && !fy) continue;
    waves.push({ fx, fy, a: 1 / Math.pow(Math.hypot(fx, fy), 1.25), p: rnd() * Math.PI * 2 });
  }
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  const img = g.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let dx = 0, dy = 0;
      for (const w of waves) {
        const ph = (2 * Math.PI * (w.fx * x + w.fy * y)) / S + w.p;
        const c0 = Math.cos(ph) * w.a * 2 * Math.PI;
        dx += c0 * w.fx;
        dy += c0 * w.fy;
      }
      const n = v3(-dx * 0.012, -dy * 0.012, 1).normalize();
      const i = (y * S + x) * 4;
      img.data[i] = (n.x * 0.5 + 0.5) * 255;
      img.data[i + 1] = (n.y * 0.5 + 0.5) * 255;
      img.data[i + 2] = (n.z * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

// one blade: lofted asymmetric airfoil sections along the span (+Y), chord along X, thickness along Z
function bladeGeometry(L = 62) {
  const spans = 36, ring = 20;
  const verts = [], idx = [];
  for (let s = 0; s <= spans; s++) {
    const u = s / spans;
    const r = 2.0 + u * L;
    const chord = u < 0.18 ? lerp(3.2, 4.8, u / 0.18) : lerp(4.8, 0.7, Math.pow((u - 0.18) / 0.82, 0.85));
    const thick = chord * lerp(0.42, 0.11, Math.min(1, u * 2.2));
    const twist = THREE.MathUtils.degToRad(lerp(14, 0, u));
    for (let k = 0; k < ring; k++) {
      const a = (k / ring) * Math.PI * 2;
      // asymmetric teardrop: rounder leading edge (x<0), sharp trailing edge (x>0)
      const cx = Math.cos(a);
      let x = (cx < 0 ? -Math.pow(-cx, 0.6) : Math.pow(cx, 1.6)) * chord * 0.5 + chord * 0.12;
      let z = Math.sin(a) * thick * 0.5 * (cx > 0 ? 1 - cx * 0.75 : 1) + (Math.sin(a) > 0 ? thick * 0.12 : 0);
      const xr = x * Math.cos(twist) - z * Math.sin(twist);
      const zr = x * Math.sin(twist) + z * Math.cos(twist);
      verts.push(xr, r, zr);
    }
  }
  for (let s = 0; s < spans; s++)
    for (let k = 0; k < ring; k++) {
      const a = s * ring + k, b2 = s * ring + ((k + 1) % ring), c = (s + 1) * ring + k, d = (s + 1) * ring + ((k + 1) % ring);
      idx.push(a, c, b2, b2, c, d);
    }
  const tip = verts.length / 3;
  verts.push(0.1, 2.0 + L + 0.2, 0);
  for (let k = 0; k < ring; k++) idx.push(spans * ring + k, tip, spans * ring + ((k + 1) % ring));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function noseGeometry() {
  const pts = [];
  for (let i = 0; i <= 32; i++) {
    const u = i / 32; // 0 at base, 1 at tip
    const r = 2.25 * Math.sqrt(1 - u * u * 0.98) * (1 - 0.15 * u);
    pts.push(new THREE.Vector2(Math.max(0.001, r), u * 3.4));
  }
  pts.push(new THREE.Vector2(0.0, 3.42));
  return new THREE.LatheGeometry(pts, 96);
}

export function sceneWind({ renderer, mats }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1920 / 1080, 0.3, 30000);

  // sun low behind the farm, slightly right
  const sunDir = v3(0.3, 0.045, -1).normalize();
  const sky = new Sky();
  sky.scale.setScalar(20000);
  const su = sky.material.uniforms;
  su.turbidity.value = 3.6;
  su.rayleigh.value = 2.4;
  su.mieCoefficient.value = 0.0026;
  su.mieDirectionalG.value = 0.8;
  su.sunPosition.value.copy(sunDir);
  if (su.cloudCoverage) {
    su.cloudCoverage.value = 0.42;
    su.cloudDensity.value = 0.55;
    su.cloudScale.value = 0.00022;
    su.cloudElevation.value = 0.55;
  }
  scene.add(sky);

  // environment from the sky, baked once
  {
    const pm = new THREE.PMREMGenerator(renderer);
    const s2 = new THREE.Scene();
    const sky2 = new Sky();
    sky2.scale.setScalar(20000);
    Object.keys(su).forEach((k) => {
      if (sky2.material.uniforms[k] && su[k].value !== undefined) {
        const v = su[k].value;
        sky2.material.uniforms[k].value = v && v.clone ? v.clone() : v;
      }
    });
    s2.add(sky2);
    scene.environment = pm.fromScene(s2, 0, 1, 40000).texture;
    scene.environmentIntensity = 0.9;
    pm.dispose();
  }

  const haze = new THREE.Color("#b98a6a");
  scene.fog = new THREE.FogExp2(haze, 0.00022);

  const water = new Water(new THREE.PlaneGeometry(40000, 40000), {
    textureWidth: 1024,
    textureHeight: 576,
    waterNormals: (() => {
      const t = waterNormals();
      return t;
    })(),
    sunDirection: sunDir.clone(),
    sunColor: 0xffc98a,
    waterColor: 0x0a1822,
    distortionScale: 2.6,
    fog: true,
  });
  water.rotation.x = -Math.PI / 2;
  scene.add(water);

  const sun = new THREE.DirectionalLight(new THREE.Color("#ffb173"), 3.2);
  sun.position.copy(sunDir).multiplyScalar(1000);
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(new THREE.Color("#7f93b3"), new THREE.Color("#121519"), 0.55));

  const white = new THREE.MeshStandardMaterial({ color: "#e7e9ec", roughness: 0.42, metalness: 0.0 });
  const grey = new THREE.MeshStandardMaterial({ color: "#c4c8cc", roughness: 0.5 });
  const yellow = new THREE.MeshStandardMaterial({ color: "#d9a60a", roughness: 0.6 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: "#3a3d42", roughness: 0.5, metalness: 0.6 });
  const blade = bladeGeometry();
  const nose = noseGeometry();
  const lightTex = radialTexture("rgba(255,255,255,1)", "rgba(255,255,255,0)");

  function turbine(seed) {
    const g = new THREE.Group();
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.3, 88, 48), white);
    tower.position.y = 12 + 44;
    const tp = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 16, 48), yellow);
    tp.position.y = 4;
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 0.6, 48), grey);
    deck.position.y = 12;
    const rail = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.08, 6, 64), darkMetal);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 13.1;
    const nacelle = new THREE.Mesh(new RoundedBoxGeometry(4.4, 4.4, 13, 4, 1.2), white);
    nacelle.position.set(0, 101, -4.0);
    const rotor = new THREE.Group();
    rotor.position.set(0, 101, 3.0);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(2.3, 48, 32), white);
    rotor.add(hub);
    const cone = new THREE.Mesh(nose, mats.red);
    cone.rotation.x = Math.PI / 2;
    cone.position.z = 0.6;
    rotor.add(cone);
    for (let k = 0; k < 3; k++) {
      const bl = new THREE.Mesh(blade, white);
      bl.rotation.z = (k / 3) * Math.PI * 2;
      rotor.add(bl);
    }
    const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: lightTex, color: new THREE.Color(14, 0.3, 0.35), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, sizeAttenuation: false, fog: false }));
    lamp.position.set(0, 103.6, -9.5);
    lamp.scale.setScalar(0.011);
    g.add(tower, tp, deck, rail, nacelle, rotor, lamp);
    g.userData = { rotor, lamp, phase: mulberry32(seed)() * Math.PI * 2 };
    return g;
  }

  const turbines = [];
  const hero = turbine(1);
  hero.rotation.y = 0.0;
  scene.add(hero);
  turbines.push(hero);
  const rnd = mulberry32(77);
  for (let row = 1; row <= 6; row++) {
    for (let col = -5; col <= 5; col++) {
      const x = col * 780 + (row % 2) * 390 + (rnd() - 0.5) * 120 + 120;
      const z = -row * 820 + (rnd() - 0.5) * 120 + 240;
      if (Math.abs(x) < 300 && z > -700) continue;
      const tb = turbine(row * 31 + col);
      tb.position.set(x, 0, z);
      scene.add(tb);
      turbines.push(tb);
    }
  }
  // a second near turbine for depth
  const near2 = turbine(99);
  near2.position.set(-420, 0, -520);
  scene.add(near2);
  turbines.push(near2);

  // evening fill in front of the hero rotor, so the red nose reads when the camera is close
  const fill = new THREE.PointLight(new THREE.Color("#ffd2b0"), 900, 0, 2);
  fill.position.set(6, 104, 16);
  scene.add(fill);

  const hub = v3(0, 101, 3.0);
  const coneTip = v3(0, 101, 3.0 + 0.6 + 3.42);

  function update(t) {
    const lt = t - 17.0;
    for (const tb of turbines) tb.userData.rotor.rotation.z = -(t * 1.15 + tb.userData.phase);
    // aviation lights blink in sync, on the bar
    const on = ((t - 18.0) % 2 + 2) % 2 < 1.0 ? 1 : 0.05;
    for (const tb of turbines) tb.userData.lamp.material.color.setRGB(14 * on, 0.3 * on, 0.35 * on);
    water.material.uniforms.time.value = t * 0.55;
    if (su.time) su.time.value = t * 40;

    // pull back from the nose cone to the wide farm
    const u = ease.out3(inv(0, 1.9, lt));
    const drift = ease.inOut2(inv(1.2, 3.0, lt));
    const center = coneTip.clone().lerp(hub, Math.min(1, u * 1.4)).lerp(v3(-30, 96, -60), ease.inOut2(inv(0.3, 3.0, lt)));
    const dirA = v3(0.02, 0.0, 1);
    const dirB = v3(0.42, -0.11, 1).normalize();
    const dir = dirA.clone().lerp(dirB, ease.inOut2(inv(0.15, 2.2, lt))).normalize();
    const dist = Math.exp(lerp(Math.log(0.95), Math.log(300), u)) + 30 * drift;
    frameAt(camera, center, dir, dist, lerp(0, -0.3, ease.inOut2(inv(0.3, 2.2, lt))), lerp(0, 0.12, ease.inOut2(inv(0.3, 2.2, lt))), 32, lerp(0.0, -0.025, drift));
    return { dof: null, bloom: 0.3, bloomRadius: 0.4, bloomThreshold: 3.0, grain: 0.04, vignette: 0.3, exposure: lerp(0.68, 0.46, ease.inOut2(inv(0.2, 2.0, lt))) };
  }

  return { scene, camera, update };
}
