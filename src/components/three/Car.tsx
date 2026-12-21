"use client";

import { useGLTF } from "@react-three/drei";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { carModel } from "@/config/car";
import { createCarMaterials } from "./materials";

export function Car({ onReady, reflection = true }: { onReady?: () => void; reflection?: boolean }) {
  const { scene } = useGLTF(carModel.file);

  const car = useMemo(() => {
    const root = scene.clone(true);
    const originals = new Map<string, THREE.MeshStandardMaterial>();
    root.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m && !originals.has(m.name)) originals.set(m.name, m);
    });
    const mats = createCarMaterials(originals);
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const name = (mesh.material as THREE.Material).name;
      if (mats[name]) mesh.material = mats[name];
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      if (name === "glass") mesh.renderOrder = 2;
    });
    return root;
  }, [scene]);

  useLayoutEffect(() => {
    onReady?.();
  }, [car, onReady]);

  // Mirrored copy under the floor for the reflection.
  const mirrored = useMemo(() => (reflection ? car.clone(true) : null), [car, reflection]);

  return (
    <>
      <primitive object={car} />
      {mirrored && <primitive object={mirrored} scale={[1, -1, 1]} />}
    </>
  );
}

useGLTF.preload(carModel.file);
