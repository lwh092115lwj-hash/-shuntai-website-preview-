import * as THREE from "three";

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, x) => clamp((x - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);
export const ease = {
  linear: (t) => t,
  inOut2: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  inOut3: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  in3: (t) => t * t * t,
  in2: (t) => t * t,
  out3: (t) => 1 - Math.pow(1 - t, 3),
  out4: (t) => 1 - Math.pow(1 - t, 4),
  outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inExpo: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
};
// closed-form damped spring 0→1, zeta = damping ratio, w = angular freq
export function spring(t, zeta = 0.8, w = 18) {
  if (t <= 0) return 0;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
}

export function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (i) => mulberry32(i * 9301 + 49297)();

// v-varying concentric turning marks for lathe parts (roughness in G, bump in R)
export function turningTexture(seed = 7, size = 2048) {
  const rnd = mulberry32(seed);
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = size;
  const g = c.getContext("2d");
  let v = 0.5;
  for (let y = 0; y < size; y++) {
    v += (rnd() - 0.5) * 0.25;
    v = v * 0.9 + 0.5 * 0.1;
    const fine = rnd() * 0.35;
    const bump = clamp(v * 0.7 + fine * 0.6);
    const rough = clamp(0.55 + (rnd() - 0.5) * 0.5 + (y % 37 < 2 ? 0.25 : 0));
    g.fillStyle = `rgb(${Math.round(bump * 255)},${Math.round(rough * 255)},0)`;
    g.fillRect(0, y, 4, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

// vertical gradient background texture
export function gradientTexture(stops, w = 16, h = 512) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, h);
  for (const [o, col] of stops) gr.addColorStop(o, col);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// radial soft spot (for contact shadows / glows)
export function radialTexture(inner = "rgba(0,0,0,0.85)", outer = "rgba(0,0,0,0)", size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, inner);
  gr.addColorStop(1, outer);
  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// a big backdrop that takes a screen-space radial+vertical gradient: a camera-locked plane
export function makeBackdrop(camera, { center = "#1b1b1f", edge = "#050506", cx = 0.5, cy = 0.55, radius = 0.85 } = {}) {
  const mat = new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      c0: { value: new THREE.Color(center) },
      c1: { value: new THREE.Color(edge) },
      ctr: { value: new THREE.Vector2(cx, cy) },
      rad: { value: radius },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.9999,1.0); }`,
    fragmentShader: `uniform vec3 c0; uniform vec3 c1; uniform vec2 ctr; uniform float rad; varying vec2 vUv;
      void main(){ vec2 d=(vUv-ctr)*vec2(1.7778,1.0); float r=length(d)/rad; float k=smoothstep(0.0,1.0,r);
      gl_FragColor=vec4(mix(c0,c1,k),1.0); }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  m.frustumCulled = false;
  m.renderOrder = -1000;
  return m;
}
