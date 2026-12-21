"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import * as THREE from "three";
import { Car } from "./Car";
import { applyFov, heroPose } from "./camera";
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

function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  useEffect(() => {
    applyFov(camera, size.width, size.height);
    camera.position.set(...heroPose.position);
    camera.lookAt(...heroPose.target);
  }, [camera, size]);
  return null;
}

export default function StudioCanvas({ visible, reducedMotion, initial, capture, onReady }: Props) {
  const [tier, setTier] = useState<Tier>(capture ? "high" : initial);
  const q = tierSettings[tier];
  const sweep = q.sweep && !reducedMotion && !capture;

  return (
    <Canvas
      frameloop={!visible ? "never" : sweep ? "always" : "demand"}
      dpr={capture ? 1 : q.dpr}
      camera={{ near: 0.1, far: 60, position: heroPose.position }}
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
      <CameraRig />
      <FrameCounter />
      <StudioLights frames={sweep ? q.envFrames : 1} sweep={sweep} />
      <Suspense fallback={null}>
        <Car onReady={onReady} reflection={q.reflection} />
        <StudioFloor shadowRes={q.shadowRes} />
      </Suspense>
    </Canvas>
  );
}
