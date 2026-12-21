import "server-only";
import type { Locale } from "@/config/locales";
import type { Dictionary } from "./dictionaries/en";

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en").then((m) => m.en),
  // Sinhala and Tamil still need review by native speakers (see the top of each file)
  si: () => import("./dictionaries/si").then((m) => m.si),
  ta: () => import("./dictionaries/ta").then((m) => m.ta),
};

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}

export type { Dictionary };
