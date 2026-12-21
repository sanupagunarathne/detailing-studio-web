/**
 * Every option in the service picker lives here.
 * Labels are in src/i18n/dictionaries/* under `options` and `serviceTypes`, keyed by id.
 *
 * `default: true` = selected at the start.
 * `parts` = the areas of the 3D car that light up when the option is chosen.
 * `onlyFor` / `notFor` = vehicle types the option applies to. Review these.
 */

export const vehicleTypes = ["car", "suv", "van", "pickup", "motorbike", "bus", "lorry"] as const;
export type VehicleType = (typeof vehicleTypes)[number];

export type CarPart =
  | "body"
  | "wheels"
  | "cabin"
  | "underbody"
  | "engine"
  | "glass"
  | "lights"
  | "front"
  | "edges";

export type Option = {
  id: string;
  parts: CarPart[];
  default?: boolean;
  onlyFor?: VehicleType[];
  notFor?: VehicleType[];
};

export type OptionGroup = {
  id: string;
  /** "multi": any number. "single": exactly one. */
  kind: "multi" | "single";
  options: Option[];
};

export type ServiceType = {
  id: "service" | "interior" | "polish" | "ceramic" | "ppf";
  groups: OptionGroup[];
  notFor?: VehicleType[];
};

export const serviceTypes: ServiceType[] = [
  {
    id: "service",
    groups: [
      {
        id: "service-included",
        kind: "multi",
        options: [
          { id: "body-wash", parts: ["body"], default: true },
          { id: "wheels-tyres", parts: ["wheels"], default: true },
          { id: "interior-vacuum", parts: ["cabin"], default: true, notFor: ["motorbike"] },
          { id: "underbody-wash", parts: ["underbody"] },
          { id: "wax", parts: ["body"] },
          { id: "engine-bay", parts: ["engine"] },
          { id: "chain-clean", parts: ["wheels"], onlyFor: ["motorbike"] },
        ],
      },
    ],
  },
  {
    id: "interior",
    notFor: ["motorbike"],
    groups: [
      {
        id: "interior-included",
        kind: "multi",
        options: [
          { id: "seat-shampoo", parts: ["cabin"], default: true },
          { id: "carpets-mats", parts: ["cabin"], default: true },
          { id: "dashboard-vents", parts: ["cabin"], default: true },
          { id: "roof-lining", parts: ["cabin"] },
          { id: "leather-care", parts: ["cabin"] },
          { id: "odour-removal", parts: ["cabin"] },
        ],
      },
    ],
  },
  {
    id: "polish",
    groups: [
      {
        id: "polish-level",
        kind: "single",
        options: [
          { id: "polish-light", parts: ["body"], default: true },
          { id: "polish-deep", parts: ["body"] },
        ],
      },
      {
        id: "polish-extras",
        kind: "multi",
        options: [
          { id: "headlight-restoration", parts: ["lights"] },
          { id: "glass-polish", parts: ["glass"], notFor: ["motorbike"] },
        ],
      },
    ],
  },
  {
    id: "ceramic",
    groups: [
      {
        id: "ceramic-included",
        kind: "multi",
        options: [
          { id: "ceramic-paint", parts: ["body"], default: true },
          { id: "ceramic-wheels", parts: ["wheels"] },
          { id: "ceramic-glass", parts: ["glass"], notFor: ["motorbike"] },
          { id: "ceramic-cabin", parts: ["cabin"], notFor: ["motorbike"] },
        ],
      },
    ],
  },
  {
    id: "ppf",
    groups: [
      {
        id: "ppf-area",
        kind: "single",
        options: [
          { id: "ppf-front", parts: ["front"], default: true },
          { id: "ppf-full", parts: ["body"] },
          { id: "ppf-edges", parts: ["edges"], notFor: ["motorbike"] },
        ],
      },
      {
        id: "ppf-finish",
        kind: "single",
        options: [
          { id: "ppf-gloss", parts: [], default: true },
          { id: "ppf-matte", parts: [] },
        ],
      },
      {
        id: "ppf-extras",
        kind: "multi",
        options: [{ id: "ppf-headlights", parts: ["lights"] }],
      },
    ],
  },
];

export type ServiceTypeId = ServiceType["id"];

export function appliesTo(item: { onlyFor?: VehicleType[]; notFor?: VehicleType[] }, v: VehicleType) {
  if (item.onlyFor && !item.onlyFor.includes(v)) return false;
  if (item.notFor && item.notFor.includes(v)) return false;
  return true;
}

/** Options selected at the start for one service type. */
export function defaultSelection(type: ServiceType): string[] {
  return type.groups.flatMap((g) => g.options.filter((o) => o.default).map((o) => o.id));
}

export function getServiceType(id: ServiceTypeId): ServiceType {
  const t = serviceTypes.find((s) => s.id === id);
  if (!t) throw new Error(`Unknown service type ${id}`);
  return t;
}
