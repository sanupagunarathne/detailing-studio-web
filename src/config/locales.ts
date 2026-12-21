/** Languages. English is served at "/", the others at "/si" and "/ta". */
export const locales = ["en"] as const; // "si" and "ta" are switched on in stage 6
export const allLocales = ["en", "si", "ta"] as const;
export type Locale = (typeof allLocales)[number];
export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Path for a locale: English has no prefix. */
export function localePath(locale: Locale, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === defaultLocale) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}
