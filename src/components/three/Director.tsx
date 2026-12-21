"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { carModel } from "@/config/car";
import { applyFov, heroKey, keyToCamera, lerpKey, sampleKeys, tourKeys, washKeys, type Key } from "./camera";
import { partMaterials } from "./materials";
import { fxUniforms } from "./paintFx";
import type { ParticleControls } from "./Particles";
import { highlight, onStoryChange, range, smooth, stillSection, stillWash, story, type Story } from "./story";

/** Values the studio lights read every frame. */
export const sceneState = { sweep: 1 };

const keys: (keyof Story)[] = ["heroOut", "wash", "polish", "ceramic", "ppf", "picker"];

/** Pure function of (damped) scroll state: the same input always gives the same picture. */
export function cameraFor(s: Story): Omit<Key, "t"> {
  if (s.wash <= 0) return lerpKey(heroKey, washKeys[0], smooth(s.heroOut));
  return sampleKeys(tourKeys, s.wash + s.polish + s.ceramic + s.ppf + s.picker);
}

export function applyFx(s: Story, particles: ParticleControls) {
  const u = fxUniforms;
  const w = s.wash;
  // Dust settles on the car as the opening scrolls away
  u.uDust.value = smooth(range(s.heroOut, 0.15, 0.95));
  u.uFoamOn.value = smooth(range(w, 0.26, 0.29));
  u.uFoamFront.value = THREE.MathUtils.lerp(2.75, -2.7, smooth(range(w, 0.28, 0.46)));
  u.uRinseLine.value = THREE.MathUtils.lerp(-3.0, 3.0, range(w, 0.56, 0.74));
  const afterWash = 1 - range(s.polish, 0.05, 0.35);
  u.uWet.value = (w >= 0.555 ? 1 : 0) * afterWash;
  u.uDrops.value = smooth(range(w, 0.72, 0.8)) * afterWash;

  particles.rinseZ = u.uRinseLine.value;
  particles.spray = smooth(range(w, 0.555, 0.58)) * (1 - smooth(range(w, 0.71, 0.745)));
  particles.drips = smooth(range(w, 0.74, 0.78)) * (1 - smooth(range(w, 0.97, 1))) * afterWash;

  // Polish: fine swirls appear once the water is gone, then clear from front to back
  u.uSwirl.value = smooth(range(s.polish, 0.02, 0.2));
  u.uSwirlClear.value = THREE.MathUtils.lerp(-0.25, 1.25, smooth(range(s.polish, 0.28, 0.85)));
  // Ceramic: beads sit on the paint, then run off slowly
  u.uBeads.value = smooth(range(s.ceramic, 0.05, 0.25)) * (1 - smooth(range(s.ppf, 0.0, 0.2)));
  u.uBeadRun.value = range(s.ceramic, 0.3, 1.0) * 1.4 + range(s.ppf, 0, 0.2) * 0.6;
  // PPF: clear film settles over the front with a thin bright edge
  u.uFilm.value = smooth(range(s.ppf, 0.08, 0.2)) * (1 - smooth(range(s.picker, 0.3, 0.8)));
  u.uFilmLine.value = THREE.MathUtils.lerp(2.6, carModel.regions.frontZ, smooth(range(s.ppf, 0.15, 0.8)));

  sceneState.sweep = 1 - smooth(range(s.heroOut, 0, 0.6));
}

const green = new THREE.Color("#1E9E5A");
const hiUniforms = { body: "uHiBody", front: "uHiFront", edges: "uHiEdges", underbody: "uHiUnder", engine: "uHiEngine" } as const;
/** How strongly whole materials glow green when chosen. Soft, so the parts stay readable. */
const glow = { wheels: 0.06, cabin: 0.05, glass: 0.04, lights: 0.12 } as const;
const tmp = new THREE.Color();
const level = { wheels: 0, cabin: 0, glass: 0, lights: 0 };
const base = new WeakMap<THREE.MeshStandardMaterial, { color: THREE.Color; intensity: number }>();

/** Eases the green highlights towards the parts chosen in the service picker. */
function applyHighlight(picker: number, k: number) {
  const on = smooth(range(picker, 0.55, 1));
  for (const [part, name] of Object.entries(hiUniforms)) {
    const u = fxUniforms[name];
    const goal = highlight.parts.has(part) ? on : 0;
    u.value += (goal - u.value) * k;
    if (Math.abs(goal - u.value) < 1e-3) u.value = goal;
  }
  for (const part of Object.keys(partMaterials) as (keyof typeof partMaterials)[]) {
    const goal = highlight.parts.has(part) ? on : 0;
    let l = level[part] + (goal - level[part]) * k;
    if (Math.abs(goal - l) < 1e-3) l = goal;
    level[part] = l;
    for (const m of partMaterials[part]) {
      let b = base.get(m);
      if (!b) base.set(m, (b = { color: m.emissive.clone(), intensity: m.emissiveIntensity }));
      // emissive = original glow + a little green; expressed at intensity 1
      m.emissive.copy(b.color).multiplyScalar(b.intensity).add(tmp.copy(green).multiplyScalar(glow[part] * l));
      m.emissiveIntensity = 1;
    }
  }
}

/** True while any highlight is still easing. */
function highlightMoving(picker: number) {
  const on = smooth(range(picker, 0.55, 1));
  for (const [part, name] of Object.entries(hiUniforms))
    if (fxUniforms[name].value !== (highlight.parts.has(part) ? on : 0)) return true;
  for (const part of Object.keys(level) as (keyof typeof level)[])
    if (level[part] !== (highlight.parts.has(part) ? on : 0)) return true;
  return false;
}

const r = carModel.regions;
Object.assign(fxUniforms.uFrontZ, { value: r.frontZ });
Object.assign(fxUniforms.uDoorFrontZ, { value: r.doorFrontZ });
Object.assign(fxUniforms.uDoorRearZ, { value: r.doorRearZ });
Object.assign(fxUniforms.uDoorMinX, { value: r.doorMinX });
Object.assign(fxUniforms.uHandleZ, { value: r.handleZ });
Object.assign(fxUniforms.uUnderY, { value: r.underY });
Object.assign(fxUniforms.uBonnetZ, { value: r.bonnetZ });

/**
 * Reads the scroll state, eases towards it, and moves the camera and the surface effects.
 * With reduced motion it jumps to one still view per step instead.
 */
export function Director({
  reducedMotion,
  instant,
  particles,
}: {
  reducedMotion: boolean;
  instant: boolean;
  particles: React.RefObject<ParticleControls>;
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const current = useRef<Story>({ ...story });
  const pos = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());

  useEffect(() => applyFov(camera, size.width, size.height), [camera, size]);
  useEffect(() => onStoryChange(() => invalidate()), [invalidate]);

  useFrame(({ clock }, delta) => {
    const cur = current.current;
    const goal: Story = { ...story };
    if (reducedMotion) {
      goal.wash = stillWash(goal.wash);
      goal.polish = stillSection(goal.polish);
      goal.ceramic = stillSection(goal.ceramic);
      goal.ppf = stillSection(goal.ppf);
    }
    const k = 1 - Math.exp(-Math.min(delta, 0.1) * 4.5);
    for (const key of keys) {
      cur[key] = reducedMotion || instant ? goal[key] : cur[key] + (goal[key] - cur[key]) * k;
      if (Math.abs(cur[key] - goal[key]) < 1e-4) cur[key] = goal[key];
    }
    keyToCamera(cameraFor(cur), pos.current, target.current);
    camera.position.copy(pos.current);
    camera.lookAt(target.current);

    applyFx(cur, particles.current);
    const hk = reducedMotion || instant ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 6);
    applyHighlight(cur.picker, hk);
    fxUniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();

    // Keep rendering while easing towards the scroll position
    if (keys.some((key) => cur[key] !== goal[key]) || highlightMoving(cur.picker)) invalidate();
  });

  return null;
}
