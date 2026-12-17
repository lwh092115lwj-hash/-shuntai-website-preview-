// Deep-groove ball bearing (6208 proportions, 1 unit = 10 mm), built from real cross-sections.
import * as THREE from "three";
import { Brush, Evaluator, SUBTRACTION } from "three-bvh-csg";
import { turningTexture } from "./util.js";

export const DIM = {
  D: 4.0, // outer radius
  d: 2.0, // bore radius
  B: 1.8, // width
  pitch: 3.0, // pitch radius
  rb: 0.635, // ball radius
  groove: 0.66, // raceway curvature radius
  outerLand: 3.36,
  innerLand: 2.64,
  balls: 9,
};

// Profile helpers -------------------------------------------------------------
// Fillet a closed polygon's corners with arcs of radius r (n segments each).
function filletPolygon(pts, r, n = 6) {
  const out = [];
  const N = pts.length;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N];
    if (p1.sharp === false) { out.push(new THREE.Vector2(p1.x, p1.y)); continue; }
    const rr = p1.r !== undefined ? p1.r : r;
    if (rr <= 0) { out.push(new THREE.Vector2(p1.x, p1.y)); continue; }
    const a = new THREE.Vector2(p0.x - p1.x, p0.y - p1.y).normalize();
    const b = new THREE.Vector2(p2.x - p1.x, p2.y - p1.y).normalize();
    const ang = Math.acos(THREE.MathUtils.clamp(a.dot(b), -1, 1));
    const t = rr / Math.tan(ang / 2);
    const s = new THREE.Vector2(p1.x + a.x * t, p1.y + a.y * t);
    const e = new THREE.Vector2(p1.x + b.x * t, p1.y + b.y * t);
    // quadratic-ish arc via bezier with control at the corner (smooth enough at these sizes)
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      const x = (1 - u) * (1 - u) * s.x + 2 * (1 - u) * u * p1.x + u * u * e.x;
      const y = (1 - u) * (1 - u) * s.y + 2 * (1 - u) * u * p1.y + u * u * e.y;
      out.push(new THREE.Vector2(x, y));
    }
  }
  return out;
}

function arc(cx, cy, r, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * (i / n);
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, sharp: false });
  }
  return pts;
}

function lathe(profile, segs) {
  return new THREE.LatheGeometry(profile, segs);
}

export function outerRingGeometry(segs = 256) {
  const { D, B, outerLand, groove, pitch, rb } = DIM;
  const h = B / 2;
  const gc = pitch + rb + 0.004 - groove; // groove centre radius
  const yLand = Math.sqrt(groove * groove - (outerLand - gc) * (outerLand - gc));
  const a0 = Math.atan2(yLand, outerLand - gc);
  // closed loop, order chosen so normals face outward
  const pts = [
    { x: D, y: -h, r: 0.09 },
    { x: D, y: h, r: 0.09 },
    { x: outerLand, y: h, r: 0.07 },
    { x: outerLand, y: yLand, r: 0.025 },
    ...arc(gc, 0, groove, a0, -a0, 40).slice(1, -1),
    { x: outerLand, y: -yLand, r: 0.025 },
    { x: outerLand, y: -h, r: 0.07 },
  ];
  const prof = filletPolygon(pts, 0.06, 8);
  prof.push(prof[0].clone());
  return lathe(prof, segs);
}

export function innerRingGeometry(segs = 256) {
  const { d, B, innerLand, groove, pitch, rb } = DIM;
  const h = B / 2;
  const gc = pitch - rb - 0.004 + groove;
  const yLand = Math.sqrt(groove * groove - (gc - innerLand) * (gc - innerLand));
  const a0 = Math.atan2(yLand, innerLand - gc); // angle in (90..180)
  const pts = [
    { x: d, y: h, r: 0.08 },
    { x: d, y: -h, r: 0.08 },
    { x: innerLand, y: -h, r: 0.07 },
    { x: innerLand, y: -yLand, r: 0.025 },
    ...arc(gc, 0, groove, -a0, -Math.PI * 2 + a0, 40).slice(1, -1),
    { x: innerLand, y: yLand, r: 0.025 },
    { x: innerLand, y: h, r: 0.07 },
  ];
  const prof = filletPolygon(pts, 0.06, 8);
  prof.push(prof[0].clone());
  return lathe(prof, segs);
}

// Machined crown cage: a band below the balls with prongs between them.
export function cageGeometry() {
  const { pitch, rb, balls } = DIM;
  const rIn = 2.73, rOut = 3.27, y0 = -0.86, y1 = 0.34;
  const ring = [
    { x: rIn, y: y0, r: 0.04 },
    { x: rOut, y: y0, r: 0.04 },
    { x: rOut, y: y1, r: 0.04 },
    { x: rIn, y: y1, r: 0.04 },
  ];
  const prof = filletPolygon(ring, 0.04, 4);
  prof.push(prof[0].clone());
  const band = new THREE.LatheGeometry(prof, 180);
  const evaluator = new Evaluator();
  evaluator.attributes = ["position", "normal"];
  let brush = new Brush(prepare(band));
  for (let i = 0; i < balls; i++) {
    const a = (i / balls) * Math.PI * 2;
    const s = new Brush(prepare(new THREE.SphereGeometry(rb + 0.05, 40, 28)));
    s.position.set(Math.cos(a) * pitch, 0, Math.sin(a) * pitch);
    s.updateMatrixWorld();
    brush.updateMatrixWorld();
    brush = evaluator.evaluate(brush, s, SUBTRACTION);
  }
  const g = brush.geometry;
  g.computeVertexNormals();
  return g;
}

function prepare(g) {
  const ng = g.index ? g.toNonIndexed() : g;
  ng.deleteAttribute("uv");
  ng.clearGroups();
  return ng;
}

export function makeMaterials() {
  const turn = turningTexture(11);
  const steel = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#d9dce1"),
    metalness: 1,
    roughness: 0.52,
    roughnessMap: turn,
    bumpMap: turn,
    bumpScale: 0.22,
    envMapIntensity: 1.0,
  });
  const ball = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#eceef2"),
    metalness: 1,
    roughness: 0.035,
    envMapIntensity: 1.15,
  });
  const brass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#d2a052"),
    metalness: 1,
    roughness: 0.26,
    envMapIntensity: 1.0,
  });
  const red = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#c70a1f"),
    metalness: 0,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.1,
  });
  const etch = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#3b3e44"),
    metalness: 0.8,
    roughness: 0.7,
    transparent: true,
    alphaMap: markingTexture(),
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  return { steel, ball, brass, red, etch };
}

function markingTexture() {
  const S = 2048;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, S, S);
  g.fillStyle = "#fff";
  g.translate(S / 2, S / 2);
  const rad = (3.62 / 4.0) * (S / 2);
  g.font = "600 44px Inter, Helvetica, Arial, sans-serif";
  const put = (text, center) => {
    const chars = text.split("");
    const widths = chars.map((ch) => g.measureText(ch).width + 7);
    const total = widths.reduce((a, b) => a + b, 0) / rad;
    let a = center - total / 2;
    chars.forEach((ch, i) => {
      const da = widths[i] / rad;
      g.save();
      g.rotate(a + da / 2);
      g.translate(0, -rad);
      g.fillText(ch, -(widths[i] - 7) / 2, 15);
      g.restore();
      a += da;
    });
  };
  put("6208 \u00b7 P4 \u00b7 C3", 0);
  put("PRECISION", Math.PI);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

// A full bearing; returns handles for animating parts.
const GEO = {};
function geo(key, fn) {
  return GEO[key] || (GEO[key] = fn());
}

export function makeBearing(mats, { redIndex = 0, cage = true, marks = true } = {}) {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(geo("outer", outerRingGeometry), mats.steel);
  const inner = new THREE.Mesh(geo("inner", innerRingGeometry), mats.steel);
  if (marks) {
    const ring = new THREE.Mesh(geo("mark", () => new THREE.RingGeometry(DIM.outerLand + 0.1, DIM.D - 0.1, 256, 1)), mats.etch);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = DIM.B / 2 + 0.002;
    // RingGeometry UVs are planar over [-outer, outer]; remap so the texture spans radius 4.0
    const uv = ring.geometry.attributes.uv;
    const p = ring.geometry.attributes.position;
    if (!ring.geometry.userData.remapped) {
      for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / (2 * DIM.D) + 0.5, p.getY(i) / (2 * DIM.D) + 0.5);
      ring.geometry.userData.remapped = true;
    }
    outer.add(ring);
  }
  const ballGeo = geo("ball", () => new THREE.SphereGeometry(DIM.rb, 64, 48));
  const ballsGroup = new THREE.Group();
  const balls = [];
  for (let i = 0; i < DIM.balls; i++) {
    const m = new THREE.Mesh(ballGeo, i === redIndex ? mats.red : mats.ball);
    const a = (i / DIM.balls) * Math.PI * 2;
    m.position.set(Math.cos(a) * DIM.pitch, 0, Math.sin(a) * DIM.pitch);
    ballsGroup.add(m);
    balls.push(m);
  }
  let cageMesh = null;
  if (cage) {
    cageMesh = new THREE.Mesh(geo("cage", cageGeometry), mats.brass);
    ballsGroup.add(cageMesh);
  }
  g.add(outer, inner, ballsGroup);
  return { group: g, outer, inner, ballsGroup, balls, cage: cageMesh };
}

export function outerRingMesh(mats, marks = false) {
  const b = makeBearing(mats, { cage: false, marks });
  const m = b.outer;
  b.group.remove(m);
  return m;
}
export function innerRingMesh(mats) {
  const b = makeBearing(mats, { cage: false, marks: false });
  const m = b.inner;
  b.group.remove(m);
  return m;
}
