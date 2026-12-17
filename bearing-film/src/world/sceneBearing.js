// Scene A — the bearing in the dark studio. Shots S1 (red macro), S2 (精密制造), S3 (montage), S8 (360°).
import * as THREE from "three";
import { makeBearing, DIM } from "./bearing.js";
import { frameAt, dirFrom, v3 } from "./frame.js";
import { clamp, inv, lerp, ease } from "./util.js";
import { makeBackdrop } from "./util.js";

export function sceneBearing({ env, envFront, mats }) {
  const scene = new THREE.Scene();
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(20, 1920 / 1080, 0.05, 400);
  const bg = makeBackdrop(camera, { center: "#2b2b30", edge: "#050506", cx: 0.62, cy: 0.55, radius: 0.95 });
  scene.add(bg);

  const pivot = new THREE.Group();
  scene.add(pivot);
  const b = makeBearing(mats, { redIndex: 0 });
  b.group.rotation.x = Math.PI / 2; // face toward +Z
  pivot.add(b.group);

  // red trail for the 360° shot: a tube around the pitch circle, revealed by drawRange
  const segs = 720, radial = 10;
  const curve = new THREE.Curve();
  curve.getPoint = (u, target = new THREE.Vector3()) => target.set(Math.cos(u * Math.PI * 2) * DIM.pitch, 0, -Math.sin(u * Math.PI * 2) * DIM.pitch);
  const trailGeo = new THREE.TubeGeometry(curve, segs, 0.045, radial, false);
  const trailMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.0, 0.08, 0.2) });
  const trail = new THREE.Mesh(trailGeo, trailMat);
  trail.position.y = DIM.rb + 0.06;
  const trailPivot = new THREE.Group();
  trailPivot.add(trail);
  b.group.add(trailPivot);

  const tmp = new THREE.Vector3();
  const redWorld = () => b.balls[0].getWorldPosition(tmp).clone();
  const PHI0 = 2.25;

  function pose({ yaw = 0, spin = 0, phi = PHI0 }) {
    pivot.rotation.set(0, yaw, 0);
    b.group.rotation.set(Math.PI / 2, 0, 0);
    b.group.rotateY(spin);
    b.ballsGroup.rotation.y = phi;
    scene.updateMatrixWorld(true);
  }

  function update(t) {
    trail.visible = false;
    scene.environmentIntensity = 1.0;
    // face-on shots (montage b/c, 360°) use the studio with a softbox behind the lens
    const faceOn = (t >= 6.5 && t < 7.5) || t >= 20.0;
    scene.environment = faceOn ? envFront : env;
    const post = { bloom: 0.1, bloomThreshold: 2.0, grain: 0.035, vignette: 0.34 };

    if (t < 6.0) {
      // S1 + S2 — red macro, pull back, bearing hero with title space on the left
      const yaw = t < 2.6 ? 0 : -0.16 * ease.inOut2(inv(2.6, 6.0, t)) * 1.0;
      const phi = PHI0 + 0.6 * ease.in2(inv(3.0, 6.0, t));
      pose({ yaw, phi });
      scene.environmentRotation.set(0, -0.9 + t * 0.38, 0);
      scene.environmentIntensity = lerp(0.3, 1.0, ease.inOut2(inv(0.2, 2.6, t)));
      bg.material.uniforms.ctr.value.set(lerp(0.5, 0.66, ease.inOut3(inv(1.9, 3.4, t))), 0.55);

      const ball = redWorld();
      const dirA = dirFrom(28, 16), dirB = dirFrom(-36, 9);
      const u = ease.inOut3(inv(1.85, 3.5, t));
      const center = ball.clone().lerp(v3(0, 0, 0), u);
      const dir = dirA.clone().lerp(dirB, u).normalize();
      const d0 = lerp(9.4, 8.7, ease.out3(inv(0, 1.85, t)));
      let dist = lerp(d0, 25.5, u);
      // late creep + accelerating push into the drop
      dist -= 1.6 * ease.inOut2(inv(3.5, 5.4, t));
      dist -= 10.5 * ease.in3(inv(5.35, 6.0, t));
      const ndcX = lerp(0, 0.4, u) * (1 - 0.6 * ease.in3(inv(5.35, 6.0, t)));
      frameAt(camera, center, dir, dist, ndcX, lerp(0, 0.02, u), lerp(18, 20, u));
      // focus: the red ball in the macro, the bearing body later
      const focusDist = camera.position.distanceTo(u < 0.5 ? ball : center);
      post.dof = { focus: focusDist, aperture: lerp(0.0055, 0.0006, u), maxblur: lerp(0.02, 0.006, u) };
      return post;
    }

    if (t < 8.0) {
      // S3 — four macro cuts on the beat
      const k = Math.floor((t - 6.0) / 0.5);
      const lt = (t - 6.0 - k * 0.5) / 0.5; // 0..1 inside the cut
      if (k === 0) {
        // (a) one chrome ball, the studio sliding across it
        pose({ phi: PHI0 + 0.6 + lt * 0.12 });
        scene.environmentRotation.set(0.15, 1.0 + lt * 1.6, 0);
        const ballW = b.balls[3].getWorldPosition(new THREE.Vector3());
        frameAt(camera, ballW, v3(0.35 - lt * 0.2, 0.25, 1), 5.2, 0.08, 0, 24, -0.12);
        post.dof = { focus: 5.2 - 0.5, aperture: 0.006, maxblur: 0.018 };
      } else if (k === 1) {
        // (b) face-on quadrant, balls and cage racing round
        pose({ phi: PHI0 + 1.2 + lt * 1.6 });
        scene.environmentRotation.set(0.05, -0.35 + lt * 0.7, 0);
        frameAt(camera, v3(2.0, -2.1, 0.2), v3(0.12, -0.18, 1).normalize(), 8.6, 0.0, 0.05, 24, 0.6);
        post.dof = { focus: 8.4, aperture: 0.0015, maxblur: 0.01 };
      } else if (k === 2) {
        // (c) face-on, tracking the red ball as it rolls
        pose({ phi: PHI0 + 1.9 + lt * 0.7 });
        scene.environmentRotation.set(0, 3.0 + lt * 0.6, 0);
        const ball = redWorld();
        frameAt(camera, ball, v3(0.18, 0.12, 1), 8.0, 0.18, 0, 20, 0.1);
        post.dof = { focus: 8.0 - 0.6, aperture: 0.0025, maxblur: 0.012 };
      } else {
        // (d) etched marking on the ring face, light sweeping
        pose({ phi: PHI0 + 2.7 });
        scene.environmentRotation.set(0.3, 4.1 + lt * 1.2, 0);
        const cx = lerp(-0.9, 0.5, lt);
        frameAt(camera, v3(cx, 3.68, 0.9), v3(0.1, -0.55, 1), 3.6, 0, -0.05, 24, 0.05);
        post.dof = { focus: 3.6, aperture: 0.004, maxblur: 0.014 };
      }
      return post;
    }

    // S8 — 360°: face-on, the red ball orbits once and draws the circle
    const lt = t - 20.0;
    const u = ease.inOut3(inv(0.1, 1.6, lt));
    const startPhi = 0.0;
    pose({ phi: startPhi + u * Math.PI * 2, spin: 0 });
    // trail rides with the cage, revealed behind the red ball
    trail.visible = u > 0.001;
    trailPivot.rotation.y = startPhi;
    trail.geometry.setDrawRange(0, Math.floor(u * segs) * radial * 6);
    scene.environmentRotation.set(0.0, -0.5 + lt * 0.45, 0);
    bg.material.uniforms.ctr.value.set(0.5, 0.5);
    const dist = lerp(26.5, 24.6, ease.out3(inv(0, 2.0, lt)));
    frameAt(camera, v3(0, 0, 0), dirFrom(6, 3), dist, 0, 0, 20, 0);
    post.dof = null;
    scene.environmentIntensity = 0.78;
    post.bloom = 0.16;
    post.bloomThreshold = 3.0;
    return post;
  }

  return { scene, camera, update };
}
