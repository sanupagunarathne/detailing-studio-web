/**
 * Which car the 3D studio shows. Change `active` to swap the car.
 * Full source, licence and credit for each file is in ASSETS.md.
 */
const cars = {
  /** Your 2026 Mercedes-Benz S-Class (W223 facelift). Not yet provided. */
  sclass: {
    file: "/models/s-class.glb",
    credit: "3D car model: source and licence to be recorded in ASSETS.md.",
  },
  /** Unbranded fallback. Khronos logos and number plate removed, repainted black. */
  carconcept: {
    file: "/models/car-concept.glb",
    credit:
      "3D car based on “Car Concept” by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, CC BY 4.0 (creativecommons.org/licenses/by/4.0). Modified: logos and plate removed, repainted.",
  },
} as const;

export const activeCar: keyof typeof cars = "carconcept";
export const carModel = cars[activeCar];
