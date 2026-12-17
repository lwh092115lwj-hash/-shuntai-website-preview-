// Scene D — 装配 ASSEMBLY: white cyclorama, exploded parts snap together on the beat.
import * as THREE from "three";
import { makeBearing, DIM } from "./bearing.js";
import { frameAt, v3, dirFrom } from "./frame.js";
import { inv, lerp, ease, makeBackdrop, radialTexture } from "./util.js";

export function sceneAssembly({ env, mats }) {
  const scene = new THREE.Scene();
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(24, 1920 / 1080, 0.02, 400);
  const bg = makeBackdrop(camera, { center: "#fbfbfa", edge: "#cfcfcb", cx: 0.5, cy: 0.62, radius: 1.05 });
  scene.add(bg);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: radialTexture("rgba(30,28,26,0.55)", "rgba(30,28,26,0)"), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -5.4;
  shadow.scale.set(16, 7, 1);
  scene.add(shadow);

  const yawPivot = new THREE.Group();
  scene.add(yawPivot);
  const axisPivot = new THREE.Group();
  yawPivot.add(axisPivot);
  const b = makeBearing(mats, { redIndex: 0 });
  axisPivot.add(b.group);
  // bearing axis (local Y) points right-front-up
  // axis 45 degrees between the camera and screen-right, so faces read and the explosion spreads
  const camD = dirFrom(-20, 14);
  const fwd = camD.clone().negate();
  const right = new THREE.Vector3().crossVectors(fwd, v3(0, 1, 0)).normalize();
  const A = camD.clone().multiplyScalar(0.72).add(right.multiplyScalar(0.69)).add(v3(0, 0.12, 0)).normalize();
  axisPivot.quaternion.setFromUnitVectors(v3(0, 1, 0), A);

  const ballHome = b.balls.map((m) => m.position.clone());
  const cageHome = b.cage.position.clone();
  let bestPhi = 0;

  function explode(s, sBall) {
    b.outer.position.set(0, 2.9 * s, 0);
    b.inner.position.set(0, -2.9 * s, 0);
    b.cage.position.set(0, -1.1 * s, 0).add(cageHome);
    b.balls.forEach((m, i) => {
      const h = ballHome[i];
      const k = 1 + 0.42 * sBall;
      m.position.set(h.x * k, 0.35 * sBall, h.z * k);
    });
  }

  const SNAP = 15.0;
  function sOf(t) {
    if (t < SNAP) {
      const drift = lerp(1.0, 0.86, ease.out3(inv(14.0, 14.55, t)));
      return drift * (1 - ease.in3(inv(14.55, SNAP, t)));
    }
    const tau = t - SNAP;
    return 0.03 * Math.exp(-11 * tau) * Math.abs(Math.sin(26 * tau));
  }

  // pick the ball rotation that puts the red ball nearest the camera for the dive
  const diveDir = dirFrom(-20, 14);
  {
    let best = -1e9;
    for (let i = 0; i < 72; i++) {
      const phi = (i / 72) * Math.PI * 2;
      b.ballsGroup.rotation.y = phi;
      yawPivot.rotation.y = 0.07 * (16.6 - 14.0);
      scene.updateMatrixWorld(true);
      const p = b.balls[0].getWorldPosition(new THREE.Vector3());
      const score = p.dot(diveDir) + 0.4 * p.y;
      if (score > best) (best = score), (bestPhi = phi);
    }
  }

  function update(t) {
    const s = sOf(t);
    explode(s, s);
    b.ballsGroup.rotation.y = bestPhi - 0.25 * Math.max(0, SNAP - t);
    yawPivot.rotation.y = 0.07 * (t - 14.0);
    scene.environmentRotation.set(0, 0.6 + (t - 14.0) * 0.35, 0);
    scene.updateMatrixWorld(true);

    const red = b.balls[0].getWorldPosition(new THREE.Vector3());
    const settle = ease.inOut2(inv(14.0, 16.2, t));
    const dive = ease.in3(inv(16.15, 17.0, t));
    const center = v3(0, 0, 0).lerp(red, ease.inOut2(inv(15.9, 16.75, t)));
    const baseDist = lerp(27, 20.5, settle);
    const dist = Math.exp(lerp(Math.log(baseDist), Math.log(0.82), dive));
    const axisW = v3(0, 1, 0).applyQuaternion(axisPivot.getWorldQuaternion(new THREE.Quaternion()));
    const dir = dirFrom(lerp(-24, -20, settle), lerp(12, 14, settle)).lerp(axisW, ease.inOut2(inv(16.05, 16.85, t))).normalize();
    frameAt(camera, center, dir, dist, lerp(0, 0, dive), lerp(-0.04, 0, dive), 24, 0);
    shadow.material.opacity = 1 - dive;
    return {
      dof: dive > 0.02 ? { focus: Math.max(0.2, dist - 0.635), aperture: 0.004, maxblur: 0.012 } : { focus: camera.position.length(), aperture: 0.0007, maxblur: 0.006 },
      bloom: 0.0,
      bloomThreshold: 5,
      grain: 0.03,
      vignette: 0.16,
      exposure: 1.0,
      toneMapping: "neutral",
    };
  }

  return { scene, camera, update };
}
