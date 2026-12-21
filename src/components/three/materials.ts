import * as THREE from "three";
import { addPaintFx } from "./paintFx";

/**
 * Site materials, keyed by the canonical names that scripts/prepare-car.mjs writes.
 * Models with other names keep their own materials.
 */
export type CarMaterials = Record<string, THREE.Material>;

/** Materials that light up as a whole in the service picker, by car part. */
export const partMaterials: Record<"wheels" | "cabin" | "glass" | "lights", THREE.MeshStandardMaterial[]> = {
  wheels: [],
  cabin: [],
  glass: [],
  lights: [],
};

export function createCarMaterials(original: Map<string, THREE.MeshStandardMaterial>): CarMaterials {
  const keepMaps = (name: string) => original.get(name);

  const paint = new THREE.MeshPhysicalMaterial({
    name: "paint",
    color: new THREE.Color("#050605"),
    metalness: 0,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.025,
    envMapIntensity: 1.5,
  });
  const paintAccent = paint.clone();
  paintAccent.name = "paint-accent";
  paintAccent.color = new THREE.Color("#030403");

  addPaintFx(paint);
  addPaintFx(paintAccent);

  const glass = new THREE.MeshPhysicalMaterial({
    name: "glass",
    color: new THREE.Color("#0b0d0c"),
    metalness: 0,
    roughness: 0.02,
    transparent: true,
    opacity: 0.72,
    envMapIntensity: 1.4,
    clearcoat: 1,
    clearcoatRoughness: 0,
  });

  addPaintFx(glass, { glass: true });

  const mirror = new THREE.MeshStandardMaterial({ name: "mirror", color: "#9aa09c", metalness: 1, roughness: 0.02 });

  const rim = new THREE.MeshPhysicalMaterial({
    name: "rim",
    color: new THREE.Color("#7d827f"),
    metalness: 1,
    roughness: 0.22,
    clearcoat: 0.6,
    clearcoatRoughness: 0.1,
  });
  const rimDark = new THREE.MeshStandardMaterial({ name: "rim-dark", color: "#111312", metalness: 0.6, roughness: 0.4 });

  const tyreSrc = keepMaps("tyre");
  const tyre = new THREE.MeshStandardMaterial({
    name: "tyre",
    color: "#2a2c2b",
    map: tyreSrc?.map ?? null,
    normalMap: tyreSrc?.normalMap ?? null,
    roughness: 0.85,
    metalness: 0,
  });
  const treadSrc = keepMaps("tyre-tread");
  const tyreTread = new THREE.MeshStandardMaterial({
    name: "tyre-tread",
    color: "#0d0e0d",
    normalMap: treadSrc?.normalMap ?? null,
    roughness: 0.9,
  });

  const brake = new THREE.MeshStandardMaterial({ name: "brake", color: "#1a1c1b", metalness: 0.5, roughness: 0.45 });
  const discSrc = keepMaps("disc");
  const disc = new THREE.MeshStandardMaterial({
    name: "disc",
    color: "#6b6f6c",
    map: discSrc?.map ?? null,
    normalMap: discSrc?.normalMap ?? null,
    metalness: 1,
    roughness: 0.55,
  });

  const headlight = new THREE.MeshStandardMaterial({
    name: "headlight",
    color: "#111",
    emissive: new THREE.Color("#f4f6f2"),
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  // Red is used only here.
  const taillight = new THREE.MeshStandardMaterial({
    name: "taillight",
    color: "#1a0204",
    emissive: new THREE.Color("#D7192D"),
    emissiveIntensity: 2.2,
    roughness: 0.25,
  });
  const signal = new THREE.MeshStandardMaterial({ name: "signal", color: "#0c0c0c", roughness: 0.3 });

  const cabin = new THREE.MeshStandardMaterial({ name: "cabin", color: "#0b0c0b", roughness: 0.6 });
  const cabinSoft = new THREE.MeshStandardMaterial({ name: "cabin-soft", color: "#161816", roughness: 0.75 });
  const dashSrc = keepMaps("cabin-dash");
  const cabinDash = new THREE.MeshStandardMaterial({
    name: "cabin-dash",
    color: "#060606",
    emissive: new THREE.Color("#a9b0ab"),
    emissiveMap: dashSrc?.emissiveMap ?? null,
    emissiveIntensity: dashSrc?.emissiveMap ? 0.35 : 0,
    roughness: 0.4,
  });
  const trim = new THREE.MeshStandardMaterial({ name: "trim", color: "#070807", roughness: 0.55, metalness: 0.2 });
  const trimMetal = new THREE.MeshStandardMaterial({ name: "trim-metal", color: "#3a3e3c", roughness: 0.35, metalness: 1 });

  partMaterials.wheels = [rim, rimDark, tyre, tyreTread, disc, brake];
  partMaterials.cabin = [cabin, cabinSoft];
  partMaterials.glass = [glass];
  partMaterials.lights = [headlight];

  return {
    paint,
    "paint-accent": paintAccent,
    glass,
    mirror,
    rim,
    "rim-dark": rimDark,
    tyre,
    "tyre-tread": tyreTread,
    brake,
    disc,
    headlight,
    taillight,
    signal,
    cabin,
    "cabin-soft": cabinSoft,
    "cabin-dash": cabinDash,
    trim,
    "trim-metal": trimMetal,
  };
}
