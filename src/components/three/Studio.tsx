"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Group } from "three";
import { sceneState } from "./Director";

const SWEEP_REST_Z = 1.2;

/**
 * Custom studio: long white softboxes above and at the sides,
 * one small green and one small red light that show up only as reflections.
 */
export function StudioLights({ frames, sweep }: { frames: number; sweep: boolean }) {
  const sweepRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!sweep || !sweepRef.current) return;
    // A slow softbox travelling from the front of the car to the back and back again.
    const t = clock.getElapsedTime();
    // Starts where the still image has it, so the hand-over is invisible.
    sweepRef.current.position.z = SWEEP_REST_Z + 4.6 * Math.sin(t * 0.3) * sceneState.sweep;
  });

  return (
    <Environment frames={frames} resolution={256} background={false}>
      <color attach="background" args={["#000000"]} />
      {/* Overhead: one wide soft panel and two long strips */}
      <Lightformer form="rect" intensity={1.4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[3.2, 10, 1]} />
      <Lightformer form="rect" intensity={4} position={[-1.6, 5.5, 0]} rotation-x={Math.PI / 2} scale={[0.35, 11, 1]} />
      <Lightformer form="rect" intensity={4} position={[1.6, 5.5, 0]} rotation-x={Math.PI / 2} scale={[0.35, 11, 1]} />
      {/* Long side softboxes: the classic line along the doors */}
      <Lightformer form="rect" intensity={5} position={[-6, 1.3, 0]} rotation-y={Math.PI / 2} scale={[12, 1.4, 1]} />
      <Lightformer form="rect" intensity={5} position={[6, 1.3, 0]} rotation-y={-Math.PI / 2} scale={[12, 1.4, 1]} />
      {/* Soft front and back fills */}
      <Lightformer form="rect" intensity={0.8} position={[0, 2, 8]} scale={[8, 2, 1]} />
      <Lightformer form="rect" intensity={0.5} position={[0, 2, -8]} rotation-y={Math.PI} scale={[8, 2, 1]} />
      {/* Accents */}
      <Lightformer form="rect" color="#1E9E5A" intensity={3} position={[2.2, 0.7, 6.5]} rotation-y={0.3} scale={[1.2, 0.45, 1]} />
      <Lightformer form="rect" color="#D7192D" intensity={2.4} position={[4.5, 0.9, -4.5]} rotation-y={(-3 * Math.PI) / 4} scale={[1.1, 0.5, 1]} />
      {/* Travelling softbox for the opening */}
      <group ref={sweepRef} position={[0, 4.2, SWEEP_REST_Z]}>
        <Lightformer form="rect" intensity={8} rotation-x={Math.PI / 2} scale={[7, 0.3, 1]} />
      </group>
    </Environment>
  );
}

export function StudioFloor({ shadowRes }: { shadowRes: number }) {
  return (
    <group>
      <FloorFade />
      <ContactShadows
        position={[0, 0.004, 0]}
        scale={[7, 9]}
        resolution={shadowRes}
        blur={2.4}
        far={1.4}
        opacity={0.85}
        frames={1}
        color="#000000"
        renderOrder={2}
      />
    </group>
  );
}

const fadeVertex = /* glsl */ `
  varying vec2 vXZ;
  void main() {
    vXZ = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fadeFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uInner;
  uniform float uOuter;
  uniform float uMin;
  varying vec2 vXZ;
  void main() {
    // Slightly oval, longer along the car
    float d = length(vXZ * vec2(1.0, 0.62));
    float a = mix(uMin, 1.0, smoothstep(uInner, uOuter, d));
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`;

/**
 * Glossy black floor. The mirrored car below it shows through a little near the car
 * and fades out with distance. Not tone mapped, so it matches the page black exactly.
 */
function FloorFade() {
  const uniforms = useMemo(() => ({
    uColor: { value: new THREE.Color("#0A0B0A") },
    uInner: { value: 1.6 },
    uOuter: { value: 4.2 },
    uMin: { value: 0.84 },
  }), []);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0} renderOrder={1}>
      <planeGeometry args={[60, 60]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        toneMapped={false}
        uniforms={uniforms}
        vertexShader={fadeVertex}
        fragmentShader={fadeFragment}
      />
    </mesh>
  );
}
