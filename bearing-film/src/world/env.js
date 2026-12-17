// Studio environments built from soft emissive panels, baked to PMREM once at load.
// Highlights sweep by rotating scene.environmentRotation, never by moving the object.
import * as THREE from "three";

const texCache = {};
function softTex(kind) {
  if (texCache[kind]) return texCache[kind];
  const W = 256, H = 256;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (kind === "box") {
    // rounded softbox: bright core, soft falloff to the edges
    const gr = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.55, "rgba(255,255,255,0.92)");
    gr.addColorStop(0.85, "rgba(255,255,255,0.25)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  } else {
    // strip: soft across its width
    const gr = g.createLinearGradient(0, 0, W, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)");
    gr.addColorStop(0.3, "rgba(255,255,255,0.9)");
    gr.addColorStop(0.5, "rgba(255,255,255,1)");
    gr.addColorStop(0.7, "rgba(255,255,255,0.9)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    const fade = g.createLinearGradient(0, 0, 0, H);
    fade.addColorStop(0, "rgba(0,0,0,1)");
    fade.addColorStop(0.12, "rgba(0,0,0,0)");
    fade.addColorStop(0.88, "rgba(0,0,0,0)");
    fade.addColorStop(1, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = fade;
    g.fillRect(0, 0, W, H);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache[kind] = t;
  return t;
}

function panel(scene, { w, h, color, intensity, pos, kind = "box", rot = 0, dark = false }) {
  const m = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).multiplyScalar(intensity),
    map: softTex(kind),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: dark ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.position.set(...pos);
  mesh.lookAt(0, 0, 0);
  mesh.rotateZ(rot);
  scene.add(mesh);
  return mesh;
}

function backdrop(scene, top, mid, bottom) {
  const g = new THREE.SphereGeometry(50, 64, 32);
  const cols = [];
  const p = g.attributes.position;
  const cT = new THREE.Color(top), cM = new THREE.Color(mid), cB = new THREE.Color(bottom), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 50;
    if (y > 0) c.copy(cM).lerp(cT, y);
    else c.copy(cM).lerp(cB, -y);
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
}

function bake(renderer, s) {
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.0);
  pm.dispose();
  return rt.texture;
}

// Dark industrial studio: big soft key overhead-left, long rim strips, low kicker.
export function studioDark(renderer, { front = false } = {}) {
  const s = new THREE.Scene();
  backdrop(s, "#141418", "#08080a", "#020202");
  panel(s, { w: 26, h: 16, color: "#fff1e2", intensity: 8.0, pos: [-12, 16, 10] }); // soft key overhead-left
  panel(s, { w: 5, h: 34, color: "#eaf1ff", intensity: 9.0, pos: [20, 3, -9], kind: "strip" }); // rim
  panel(s, { w: 4, h: 30, color: "#ffffff", intensity: 5.0, pos: [-21, -2, -7], kind: "strip" }); // back rim left
  // a broken ring of soft boxes around the equator (light tent with gaps), so chrome always has
  // a gradient to reflect, whatever the environment rotation
  const ringBoxes = [
    [0, 4.5, 12], [55, 2.2, 10], [110, 3.4, 9], [170, 1.6, 10], [230, 3.0, 9], [295, 2.4, 11],
  ];
  for (const [az, inten, size] of ringBoxes) {
    const a = THREE.MathUtils.degToRad(az);
    panel(s, { w: size, h: size * 1.3, color: "#f2f4fa", intensity: inten, pos: [Math.sin(a) * 26, 3, Math.cos(a) * 26] });
  }
  panel(s, { w: 14, h: 14, color: "#ffd9b8", intensity: 1.6, pos: [16, -12, 14] }); // warm low fill
  // low front bounce, just under the horizon: faces seen head-on reflect this, not the void
  panel(s, { w: 18, h: 11, color: "#eef1f6", intensity: 2.4, pos: [3, -4, 26] });
  // face-on variant: a wide softbox straight behind the lens so flat ring faces read as polished
  if (front) panel(s, { w: 34, h: 18, color: "#f4f6fb", intensity: 2.6, pos: [0, -1.5, 26] });
  return bake(renderer, s);
}

// Oxblood studio for the hero: red bounce and red rims, white key.
export function studioRed(renderer) {
  const s = new THREE.Scene();
  backdrop(s, "#2a0409", "#12020a", "#050102");
  panel(s, { w: 24, h: 16, color: "#fff0e8", intensity: 4.0, pos: [-12, 16, 10] });
  panel(s, { w: 5, h: 34, color: "#ff5a6e", intensity: 4.5, pos: [20, 3, -9], kind: "strip" });
  panel(s, { w: 36, h: 18, color: "#d0001b", intensity: 2.0, pos: [0, -14, -18] });
  panel(s, { w: 16, h: 30, color: "#ff1f3a", intensity: 2.4, pos: [-22, 0, 4] });
  panel(s, { w: 40, h: 3, color: "#ffffff", intensity: 2.0, pos: [2, -6, 22], kind: "strip", rot: Math.PI / 2 });
  return bake(renderer, s);
}

// White cyclorama with black flags so chrome keeps its edges.
export function studioWhite(renderer) {
  const s = new THREE.Scene();
  backdrop(s, "#f2f2f0", "#d9d9d6", "#9e9e9b");
  panel(s, { w: 30, h: 18, color: "#ffffff", intensity: 2.2, pos: [-10, 16, 10] });
  panel(s, { w: 6, h: 30, color: "#ffffff", intensity: 2.0, pos: [20, 2, -6], kind: "strip" });
  panel(s, { w: 10, h: 34, color: "#16181b", intensity: 1, pos: [-19, 0, -4], dark: true });
  panel(s, { w: 44, h: 8, color: "#1b1d21", intensity: 1, pos: [0, -14, 14], dark: true });
  panel(s, { w: 8, h: 26, color: "#202226", intensity: 1, pos: [12, 0, 20], dark: true });
  return bake(renderer, s);
}
