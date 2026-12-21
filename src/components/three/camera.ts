import * as THREE from "three";

/** Horizontal field of view in degrees. Kept fixed so the car always fits the width of its box. */
export const H_FOV = 38;
/** Narrow boxes (phones) frame the car a little tighter. */
export const H_FOV_NARROW = 31;

export type Pose = { position: [number, number, number]; target: [number, number, number] };

/** Opening view: front three-quarter, slightly low, like a studio photograph. */
export const heroPose: Pose = { position: [4.6, 1.25, 6.4], target: [0, 0.55, 0.15] };

export function applyFov(camera: THREE.PerspectiveCamera, width: number, height: number) {
  const aspect = width / height;
  const h = THREE.MathUtils.degToRad(width < 640 ? H_FOV_NARROW : H_FOV);
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(h / 2) / aspect));
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
}
