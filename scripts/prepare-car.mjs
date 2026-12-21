/**
 * Prepares a car model for the website.
 *
 *   node scripts/prepare-car.mjs carconcept <input.glb>
 *
 * - removes logos, emblems and the number plate
 * - renames materials to the names the site expects:
 *     paint, paint-accent, glass, mirror, rim, rim-dark, tyre, brake, disc,
 *     headlight, taillight, signal, cabin, cabin-soft, trim
 * - straightens steered wheels
 * - converts textures to WebP (max 1024 px) and compresses meshes with Meshopt
 *
 * Each model gets its own recipe below. Add one for the S-Class when the file arrives.
 */
import fs from "node:fs";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, getBounds, meshopt, prune, textureCompress } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";

const recipes = {
  carconcept: {
    output: "public/models/car-concept.glb",
    removeNodes: ["License Plate", "InteriorSteeringEmblem"],
    /** Material name in the file -> name used by the site */
    materials: {
      "Paint 1 Carmine": "paint",
      "Paint 2 Carmine": "paint-accent",
      Glass: "glass",
      Mirror: "mirror",
      Rim2: "rim",
      Rim1: "rim-dark",
      Tireside: "tyre",
      Tiretread: "tyre-tread",
      Brake: "brake",
      Disc: "disc",
      Headlight: "headlight",
      Brakelight: "taillight",
      Signallight: "signal",
      "Interior 1": "cabin",
      "Interior 2": "cabin",
      "Interior 3 Carmine": "cabin-soft",
      Floormat: "cabin",
      Dashboard: "cabin-dash",
      "Panel Sides": "cabin",
      Mechanical: "trim",
      Hardware: "trim-metal",
      "": "trim",
    },
    /** Rectangles (x, y, w, h in pixels) to paint over on textures used by these materials. */
    paintOver: [
      { material: "Tireside", slot: "base", fill: { r: 29, g: 29, b: 29 }, rects: [[4, 356, 92, 282], [952, 430, 72, 170]] },
      { material: "Tireside", slot: "normal", fill: { r: 128, g: 127, b: 255 }, rects: [[4, 356, 92, 282], [952, 430, 72, 170]] },
    ],
    /** The Khronos logo texture is used as glow on several materials. Remove all emissive maps except these. */
    keepEmissiveMaps: ["Dashboard"],
    /** Front wheels are steered in the source; copy the rear wheel rotation. */
    straightenWheels: [
      ["WheelFrontL", "WheelRearL"],
      ["WheelFrontR", "WheelRearR"],
    ],
  },
};

const [, , recipeName, input] = process.argv;
const recipe = recipes[recipeName];
if (!recipe || !input) {
  console.error("Usage: node scripts/prepare-car.mjs <" + Object.keys(recipes).join("|") + "> <input.glb>");
  process.exit(1);
}

await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(input);
const root = doc.getRoot();

// Material variants and iridescence are not used.
for (const ext of root.listExtensionsUsed()) {
  if (["KHR_materials_variants", "KHR_materials_iridescence"].includes(ext.extensionName)) ext.dispose();
}

for (const name of recipe.removeNodes) {
  const node = root.listNodes().find((n) => n.getName() === name);
  if (!node) throw new Error(`Node not found: ${name}`);
  node.dispose();
  console.log("removed node", name);
}

for (const [front, rear] of recipe.straightenWheels ?? []) {
  const f = root.listNodes().find((n) => n.getName() === front);
  const r = root.listNodes().find((n) => n.getName() === rear);
  if (f && r) f.setRotation(r.getRotation());
}

for (const job of recipe.paintOver) {
  const mat = root.listMaterials().find((m) => m.getName() === job.material);
  const tex = job.slot === "base" ? mat.getBaseColorTexture() : mat.getNormalTexture();
  const img = sharp(Buffer.from(tex.getImage()));
  const overlays = job.rects.map(([x, y, w, h]) => ({
    input: { create: { width: w, height: h, channels: 3, background: job.fill } },
    left: x,
    top: y,
  }));
  tex.setImage(new Uint8Array(await img.composite(overlays).png().toBuffer()));
  console.log("painted over logos on", job.material, job.slot);
}

for (const mat of root.listMaterials()) {
  const original = mat.getName();
  if (!recipe.keepEmissiveMaps.includes(original) && mat.getEmissiveTexture()) {
    mat.setEmissiveTexture(null);
    mat.setEmissiveFactor([0, 0, 0]);
  }
  const target = recipe.materials[original];
  if (target) mat.setName(target);
}

// Colours: gloss black paint, no red outside the tail lights.
const set = (name, fn) => root.listMaterials().filter((m) => m.getName() === name).forEach(fn);
set("paint", (m) => m.setBaseColorFactor([0.012, 0.012, 0.012, 1]).setMetallicFactor(0).setRoughnessFactor(0.18));
set("paint-accent", (m) => m.setBaseColorFactor([0.008, 0.008, 0.008, 1]).setMetallicFactor(0).setRoughnessFactor(0.15));
set("cabin-soft", (m) => m.setBaseColorFactor([0.03, 0.03, 0.03, 1]));
set("brake", (m) => m.setBaseColorFactor([0.06, 0.065, 0.062, 1]).setRoughnessFactor(0.4));

await doc.transform(
  prune(),
  dedup(),
  textureCompress({ encoder: sharp, targetFormat: "webp", resize: [1024, 1024], quality: 88 }),
  meshopt({ encoder: MeshoptEncoder, level: "medium" }),
);

const b = getBounds(root.listScenes()[0]);
fs.mkdirSync(path.dirname(recipe.output), { recursive: true });
await io.write(recipe.output, doc);
const size = fs.statSync(recipe.output).size;
console.log("materials:", [...new Set(root.listMaterials().map((m) => m.getName()))].join(", "));
console.log("bounds (m):", b.min.map((v) => v.toFixed(2)).join(","), "to", b.max.map((v) => v.toFixed(2)).join(","));
console.log(`wrote ${recipe.output}: ${(size / 1024 / 1024).toFixed(2)} MB`);
if (size > 4 * 1024 * 1024) {
  console.error("Over 4 MB budget");
  process.exit(1);
}
