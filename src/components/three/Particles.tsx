"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Fine rinse spray at the edge of the rinse line (left side of the car),
 * and drops falling from the sills after the rinse.
 * Everything moves in the vertex shader; the CPU only updates a few uniforms.
 */
export type ParticleControls = { spray: number; rinseZ: number; drips: number };

const sprayVertex = /* glsl */ `
  uniform float uTime; uniform float uZ; uniform float uAmount; uniform float uPixel;
  attribute vec4 seed;
  varying float vAlpha;
  void main() {
    float life = fract(seed.x + uTime * (0.7 + seed.y * 0.6));
    // Leaves the panel and drifts outwards and down a little
    vec3 p = vec3(-1.12 - life * (0.25 + seed.z * 0.35), 0.18 + seed.w * 1.0 - life * life * 0.25, uZ + (seed.y - 0.5) * 0.5 + (seed.z - 0.5) * life * 0.4);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPixel * (1.4 + seed.z * 2.6) * (6.0 / -mv.z);
    vAlpha = uAmount * (1.0 - life) * smoothstep(0.0, 0.1, life) * 0.85;
  }
`;
const dripVertex = /* glsl */ `
  uniform float uTime; uniform float uAmount; uniform float uPixel;
  attribute vec4 seed;
  varying float vAlpha;
  void main() {
    float t = fract(seed.x + uTime * (0.35 + seed.y * 0.3));
    float side = seed.w > 0.5 ? 1.0 : -1.0;
    float startY = 0.26 + seed.z * 0.05;
    vec3 p = vec3(side * (1.06 + seed.z * 0.04), startY - t * t * startY, (seed.y - 0.5) * 3.2);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPixel * 2.0 * (6.0 / -mv.z);
    vAlpha = uAmount * smoothstep(0.0, 0.15, t) * (1.0 - smoothstep(0.85, 1.0, t)) * 0.8;
  }
`;
const fragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.15, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(0.92, 0.94, 0.93) * a, a);
  }
`;

function seeds(count: number) {
  const g = new THREE.BufferGeometry();
  const s = new Float32Array(count * 4);
  for (let i = 0; i < s.length; i++) s[i] = Math.random();
  g.setAttribute("seed", new THREE.BufferAttribute(s, 4));
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.6, 0), 6);
  return g;
}

export function Particles({ controls, count }: { controls: React.RefObject<ParticleControls>; count: number }) {
  const spray = useMemo(() => seeds(count), [count]);
  const drips = useMemo(() => seeds(Math.round(count / 6)), [count]);
  const [sprayU] = useState(() => ({ uTime: { value: 0 }, uZ: { value: 0 }, uAmount: { value: 0 }, uPixel: { value: 1 } }));
  const [dripU] = useState(() => ({ uTime: { value: 0 }, uAmount: { value: 0 }, uPixel: { value: 1 } }));
  const sprayRef = useRef<THREE.Points>(null);
  const dripRef = useRef<THREE.Points>(null);

  useFrame(({ clock, gl }) => {
    const c = controls.current;
    const t = clock.getElapsedTime();
    const px = gl.getPixelRatio() * 2.2;
    const sp = sprayRef.current;
    if (sp) {
      const u = (sp.material as THREE.ShaderMaterial).uniforms;
      u.uTime.value = t;
      u.uZ.value = c.rinseZ;
      u.uAmount.value = c.spray;
      u.uPixel.value = px;
      sp.visible = c.spray > 0.01;
    }
    const dr = dripRef.current;
    if (dr) {
      const u = (dr.material as THREE.ShaderMaterial).uniforms;
      u.uTime.value = t;
      u.uAmount.value = c.drips;
      u.uPixel.value = px;
      dr.visible = c.drips > 0.01;
    }
  });

  const common = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  return (
    <>
      <points ref={sprayRef} geometry={spray} frustumCulled={false}>
        <shaderMaterial vertexShader={sprayVertex} fragmentShader={fragment} uniforms={sprayU} {...common} />
      </points>
      <points ref={dripRef} geometry={drips} frustumCulled={false}>
        <shaderMaterial vertexShader={dripVertex} fragmentShader={fragment} uniforms={dripU} {...common} />
      </points>
    </>
  );
}
