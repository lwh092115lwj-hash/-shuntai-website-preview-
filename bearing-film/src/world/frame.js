import * as THREE from "three";

const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), _t = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

// Place the camera so that `center` appears at NDC (ndcX, ndcY), viewed from direction `dir`
// (pointing from center to camera) at distance `dist`.
export function frameAt(cam, center, dir, dist, ndcX = 0, ndcY = 0, fov = cam.fov, roll = 0) {
  if (fov !== cam.fov) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
  _f.copy(dir).normalize();
  cam.position.copy(center).addScaledVector(_f, dist);
  _f.negate(); // forward
  _r.crossVectors(_f, UP).normalize();
  _u.crossVectors(_r, _f).normalize();
  const halfH = dist * Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const halfW = halfH * cam.aspect;
  _t.copy(center).addScaledVector(_r, -ndcX * halfW).addScaledVector(_u, -ndcY * halfH);
  cam.up.copy(UP);
  if (roll) cam.up.applyAxisAngle(_f, roll);
  cam.lookAt(_t);
}

export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
export function lerpV(a, b, t, out = new THREE.Vector3()) {
  return out.copy(a).lerp(b, t);
}
// spherical direction helper: azimuth around Y (deg), elevation (deg)
export function dirFrom(azDeg, elDeg) {
  const az = THREE.MathUtils.degToRad(azDeg), el = THREE.MathUtils.degToRad(elDeg);
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
}
