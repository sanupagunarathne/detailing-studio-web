/**
 * Which car the 3D studio shows. Change `active` to swap the car.
 * Full source, licence and credit for each file is in ASSETS.md.
 */
const cars = {
  /** Your 2026 Mercedes-Benz S-Class (W223 facelift). Not yet provided. */
  sclass: {
    file: "/models/s-class.glb",
    // Measure these for the S-Class with scripts/inspect-model.mjs when the file arrives
    regions: { frontZ: 1.0, doorFrontZ: 1.3, doorRearZ: -0.9, doorMinX: 0.85, handleZ: -0.7, underY: 0.3, bonnetZ: 1.4 },
    credit: "3D car model: source and licence to be recorded in ASSETS.md.",
  },
  /** Unbranded fallback. Khronos logos and number plate removed, repainted black. */
  carconcept: {
    file: "/models/car-concept.glb",
    /** Areas used for the green highlights in the service picker, in metres. Front is +Z. */
    regions: { frontZ: 0.75, doorFrontZ: 1.1, doorRearZ: -0.55, doorMinX: 0.85, handleZ: -0.48, underY: 0.3, bonnetZ: 1.1 },
    credit:
      "3D car based on “Car Concept” by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, CC BY 4.0 (creativecommons.org/licenses/by/4.0). Modified: logos and plate removed, repainted.",
  },
} as const;

export const activeCar: keyof typeof cars = "carconcept";
export const carModel = cars[activeCar];
