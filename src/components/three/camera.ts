import * as THREE from "three";

/** Horizontal field of view in degrees. Kept fixed so the car always fits the width of its box. */
export const H_FOV = 38;
/** Narrow boxes (phones) frame the car a little tighter. */
export const H_FOV_NARROW = 31;

export function applyFov(camera: THREE.PerspectiveCamera, width: number, height: number) {
  const aspect = width / height;
  const h = THREE.MathUtils.degToRad(width < 640 ? H_FOV_NARROW : H_FOV);
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(h / 2) / aspect));
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
}

/**
 * A camera key: orbit angle around the car (degrees, 0 = straight in front, 90 = right side),
 * distance from the target, camera height, and the point it looks at.
 */
export type Key = { t: number; az: number; dist: number; y: number; target: [number, number, number] };

/** Opening view: front three-quarter, slightly low, like a studio photograph. */
export const heroKey: Omit<Key, "t"> = { az: 36.35, dist: 7.76, y: 1.25, target: [0, 0.55, 0.15] };

/**
 * The wash turn: one smooth 360 degree orbit, from the side view to the front three-quarter.
 * `t` is progress through the pinned wash section.
 */
export const washKeys: Key[] = [
  { t: 0.0, az: 90, dist: 9.4, y: 1.45, target: [0, 0.6, 0] }, // wide side view
  { t: 0.12, az: 92, dist: 8.2, y: 1.35, target: [0, 0.6, 0.1] }, // slow push in
  { t: 0.28, az: 68, dist: 3.9, y: 0.85, target: [1.0, 0.5, 1.05] }, // front wheel and door
  { t: 0.46, az: 148, dist: 6.4, y: 1.6, target: [0.2, 0.55, -0.6] }, // travel to the rear as foam spreads
  { t: 0.56, az: 196, dist: 7.6, y: 3.6, target: [0, 0.45, -0.2] }, // high rear three-quarter, full foam
  { t: 0.74, az: 268, dist: 4.6, y: 1.0, target: [-0.9, 0.6, 0.3] }, // along the other side, rinse
  { t: 0.9, az: 322, dist: 5.4, y: 0.95, target: [-0.4, 0.55, 1.4] }, // front corner, wet paint, drops
  { t: 1.0, az: 396.35, dist: 7.76, y: 1.25, target: [0, 0.55, 0.15] }, // settle: front three-quarter
];

/**
 * The whole tour after the opening, as one curve over G = wash + polish + ceramic + ppf + picker
 * (each 0..1, in page order, so G runs from 0 to 5 without gaps).
 */
export const tourKeys: Key[] = [
  ...washKeys,
  // Polish: close to the bonnet and wing, where the overhead strips reflect
  { t: 1.3, az: 383, dist: 4.3, y: 1.95, target: [0.35, 0.7, 1.25] },
  { t: 1.85, az: 372, dist: 4.0, y: 1.9, target: [0.2, 0.75, 0.9] },
  // Ceramic: low along the rear door and wing, so beads catch the light
  { t: 2.3, az: 468, dist: 4.6, y: 1.05, target: [0.9, 0.7, -0.3] },
  { t: 2.85, az: 478, dist: 4.3, y: 0.95, target: [0.95, 0.65, -0.6] },
  // PPF: the front section
  { t: 3.3, az: 418, dist: 5.0, y: 1.45, target: [0.2, 0.6, 1.3] },
  { t: 3.85, az: 408, dist: 5.4, y: 1.4, target: [0.1, 0.6, 1.2] },
  // Service picker: the whole car, calm three-quarter view
  { t: 4.0, az: 400, dist: 8.0, y: 1.6, target: [0, 0.55, 0.1] },
  { t: 5.0, az: 400, dist: 8.6, y: 1.75, target: [0, 0.5, 0] },
];

type Channel = (k: Omit<Key, "t">) => number;
const channels: Channel[] = [
  (k) => k.az,
  (k) => k.dist,
  (k) => k.y,
  (k) => k.target[0],
  (k) => k.target[1],
  (k) => k.target[2],
];

/** Monotone cubic (Fritsch–Carlson): smooth, and never overshoots, so the camera cannot swing into the car. */
function monotone(xs: number[], ys: number[], x: number): number {
  const n = xs.length;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[n - 1]) return ys[n - 1];
  const d: number[] = [];
  const m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      m[i] = k * a * d[i];
      m[i + 1] = k * b * d[i];
    }
  }
  let i = 0;
  while (x > xs[i + 1]) i++;
  const h = xs[i + 1] - xs[i];
  const t = (x - xs[i]) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * ys[i] +
    (t3 - 2 * t2 + t) * h * m[i] +
    (-2 * t3 + 3 * t2) * ys[i + 1] +
    (t3 - t2) * h * m[i + 1]
  );
}

export function sampleKeys(keys: Key[], t: number): Omit<Key, "t"> {
  const xs = keys.map((k) => k.t);
  const v = channels.map((c) => monotone(xs, keys.map(c), t));
  return { az: v[0], dist: v[1], y: v[2], target: [v[3], v[4], v[5]] };
}

export function lerpKey(a: Omit<Key, "t">, b: Omit<Key, "t">, t: number): Omit<Key, "t"> {
  const l = (x: number, y: number) => x + (y - x) * t;
  return {
    az: l(a.az, b.az),
    dist: l(a.dist, b.dist),
    y: l(a.y, b.y),
    target: [l(a.target[0], b.target[0]), l(a.target[1], b.target[1]), l(a.target[2], b.target[2])],
  };
}

// Car footprint plus a margin. The camera is pushed out if a key would put it inside.
const SAFE = { x: 1.17 + 0.6, z: 2.45 + 0.6, y: 1.15 + 0.5 };

export function keyToCamera(k: Omit<Key, "t">, outPos: THREE.Vector3, outTarget: THREE.Vector3) {
  const a = THREE.MathUtils.degToRad(k.az);
  outTarget.set(k.target[0], k.target[1], k.target[2]);
  outPos.set(k.target[0] + Math.sin(a) * k.dist, k.y, k.target[2] + Math.cos(a) * k.dist);
  // Never inside the car: if within the safe box, push out along the horizontal direction.
  if (Math.abs(outPos.x) < SAFE.x && Math.abs(outPos.z) < SAFE.z && outPos.y < SAFE.y) {
    const sx = SAFE.x / Math.max(Math.abs(outPos.x), 1e-3);
    const sz = SAFE.z / Math.max(Math.abs(outPos.z), 1e-3);
    const s = Math.min(sx, sz);
    outPos.x *= s;
    outPos.z *= s;
  }
}
