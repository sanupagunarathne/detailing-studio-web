/**
 * Equipment shown on the site. Names and descriptions are in the dictionaries under `equipment.items`.
 *
 * `confirmed: false` = generic placeholder. When you know the real brand and model,
 * fill in `brand` and `model` and set `confirmed: true`. Only confirmed items show a brand.
 * Do not add logos or words like "official", "certified" or "partner".
 */
export type EquipmentItem = {
  id: string;
  group: "machines" | "pads" | "liquids";
  confirmed: boolean;
  brand: string | null;
  model: string | null;
  /** Neutral, unbranded photo in /public. null shows a labelled placeholder. */
  image: string | null;
};

export const equipment: EquipmentItem[] = [
  { id: "polisher-large", group: "machines", confirmed: false, brand: null, model: null, image: null },
  { id: "polisher-compact", group: "machines", confirmed: false, brand: null, model: null, image: null },
  { id: "polisher-small", group: "machines", confirmed: false, brand: null, model: null, image: null },
  { id: "pad-cutting", group: "pads", confirmed: false, brand: null, model: null, image: null },
  { id: "pad-finishing", group: "pads", confirmed: false, brand: null, model: null, image: null },
  { id: "liquid-shampoo", group: "liquids", confirmed: false, brand: null, model: null, image: null },
  { id: "liquid-compound", group: "liquids", confirmed: false, brand: null, model: null, image: null },
  { id: "liquid-polish", group: "liquids", confirmed: false, brand: null, model: null, image: null },
  { id: "liquid-ceramic", group: "liquids", confirmed: false, brand: null, model: null, image: null },
];

export const equipmentGroups = ["machines", "pads", "liquids"] as const;
