"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { Car } from "./Car";
import { Director } from "./Director";
import { Particles, type ParticleControls } from "./Particles";
import { lowerTier, tierSettings, type Tier } from "./quality";
import { StudioFloor, StudioLights } from "./Studio";

type Props = {
  visible: boolean;
  reducedMotion: boolean;
  initial: Tier;
  capture?: boolean;
  onReady: () => void;
};

/** Frame counter, used by the browser tests to confirm rendering pauses off screen. */
function FrameCounter() {
  useFrame(() => {
    const w = window as unknown as { __studioFrames?: number };
    w.__studioFrames = (w.__studioFrames ?? 0) + 1;
  });
  return null;
}


export default function StudioCanvas({ visible, reducedMotion, initial, capture, onReady }: Props) {
  const [tier, setTier] = useState<Tier>(capture ? "high" : initial);
  const q = tierSettings[tier];
  const sweep = q.sweep && !reducedMotion && !capture;
  const particles = useRef<ParticleControls>({ spray: 0, rinseZ: -3, drips: 0 });

  return (
    <Canvas
      frameloop={!visible ? "never" : reducedMotion || capture ? "demand" : "always"}
      dpr={capture ? 1 : q.dpr}
      camera={{ near: 0.1, far: 60, position: [4.6, 1.25, 6.4] }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: !!capture,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
      }}
      onCreated={({ scene }) => {
        scene.background = new THREE.Color("#0A0B0A");
      }}
      aria-hidden
    >
      {!capture && (
        <PerformanceMonitor
          flipflops={2}
          onDecline={() => setTier((t) => lowerTier(t))}
        />
      )}
      <Director reducedMotion={reducedMotion} instant={!!capture} particles={particles} />
      <FrameCounter />
      <StudioLights frames={sweep ? q.envFrames : 1} sweep={sweep} />
      <Suspense fallback={null}>
        <Car onReady={onReady} reflection={q.reflection} />
        {!reducedMotion && <Particles controls={particles} count={tier === "low" ? 160 : 420} />}
        <StudioFloor shadowRes={q.shadowRes} />
      </Suspense>
    </Canvas>
  );
}
