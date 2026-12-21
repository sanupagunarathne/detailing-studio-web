import "server-only";
import type { Locale } from "@/config/locales";
import type { Dictionary } from "./dictionaries/en";

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en").then((m) => m.en),
  // Stage 6: Sinhala and Tamil
  si: () => import("./dictionaries/en").then((m) => m.en),
  ta: () => import("./dictionaries/en").then((m) => m.en),
};

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}

export type { Dictionary };
