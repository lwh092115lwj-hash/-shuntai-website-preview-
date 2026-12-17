// Scene G — 精密轴承 hero in the oxblood studio; ends face-on, shrinking into the mark.
import * as THREE from "three";
import { makeBearing } from "./bearing.js";
import { frameAt, v3, dirFrom } from "./frame.js";
import { inv, lerp, ease, makeBackdrop } from "./util.js";

export const MARK_PX = 236; // outer diameter of the end-card mark, px — keep in sync with the HTML

export function sceneHero({ env, mats }) {
  const scene = new THREE.Scene();
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(20, 1920 / 1080, 0.05, 1000);
  const bg = makeBackdrop(camera, { center: "#4a0a14", edge: "#070102", cx: 0.33, cy: 0.5, radius: 0.95 });
  scene.add(bg);

  const pivot = new THREE.Group();
  scene.add(pivot);
  const b = makeBearing(mats, { redIndex: 0 });
  b.group.rotation.x = Math.PI / 2;
  pivot.add(b.group);

  // distance at which the 8-unit outer diameter spans MARK_PX on a 1080 px frame (fov 20)
  const markDist = (8 / MARK_PX) * 540 / Math.tan(THREE.MathUtils.degToRad(10));

  function update(t) {
    const lt = t - 22.0;
    const go = ease.inOut3(inv(3.15, 3.98, lt)); // turn face-on and centre
    const out = ease.in3(inv(3.25, 4.0, lt)); // pull back to the mark's size
    const yaw = lerp(0.62 - lt * 0.1, 0, go);
    pivot.rotation.set(lerp(0.08, 0, go), yaw, 0);
    b.ballsGroup.rotation.y = 1.1 + lt * 0.45;
    scene.environmentRotation.set(0, -0.6 + lt * 0.42, 0);
    bg.material.uniforms.ctr.value.set(lerp(0.33, 0.5, go), 0.5);
    scene.updateMatrixWorld(true);
    const dist0 = lerp(26.0, 24.0, ease.out3(inv(0, 3.0, lt)));
    const dist = Math.exp(lerp(Math.log(dist0), Math.log(markDist), out));
    const dir = dirFrom(lerp(14, 0, go), lerp(6, 0, go));
    frameAt(camera, v3(0, 0, 0), dir, dist, lerp(-0.31, 0, go), lerp(0.0, 0.11, go), 20, 0);
    return {
      dof: { focus: camera.position.length(), aperture: lerp(0.0005, 0, go), maxblur: 0.006 },
      bloom: 0.1,
      bloomThreshold: 2.0,
      grain: 0.035,
      vignette: 0.3,
      fade: 0,
    };
  }

  return { scene, camera, update, markDist };
}
