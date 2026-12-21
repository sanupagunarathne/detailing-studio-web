"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { applyFov, heroKey, keyToCamera, lerpKey, sampleKeys, washKeys, type Key } from "./camera";
import { fxUniforms } from "./paintFx";
import type { ParticleControls } from "./Particles";
import { onStoryChange, range, smooth, stillWash, story, type Story } from "./story";

/** Values the studio lights read every frame. */
export const sceneState = { sweep: 1 };

const keys: (keyof Story)[] = ["heroOut", "wash", "polish", "ceramic", "ppf", "picker"];

/** Pure function of (damped) scroll state: the same input always gives the same picture. */
export function cameraFor(s: Story): Omit<Key, "t"> {
  if (s.wash <= 0) return lerpKey(heroKey, washKeys[0], smooth(s.heroOut));
  return sampleKeys(washKeys, s.wash);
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

  sceneState.sweep = 1 - smooth(range(s.heroOut, 0, 0.6));
}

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
    if (reducedMotion) goal.wash = stillWash(goal.wash);
    const k = 1 - Math.exp(-Math.min(delta, 0.1) * 4.5);
    for (const key of keys) {
      cur[key] = reducedMotion || instant ? goal[key] : cur[key] + (goal[key] - cur[key]) * k;
      if (Math.abs(cur[key] - goal[key]) < 1e-4) cur[key] = goal[key];
    }
    keyToCamera(cameraFor(cur), pos.current, target.current);
    camera.position.copy(pos.current);
    camera.lookAt(target.current);

    applyFx(cur, particles.current);
    fxUniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();

    // Keep rendering while easing towards the scroll position
    if (keys.some((key) => cur[key] !== goal[key])) invalidate();
  });

  return null;
}
