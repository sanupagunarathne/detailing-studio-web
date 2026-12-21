import type { MetadataRoute } from "next";
import { locales, localePath } from "@/config/locales";
import { site } from "@/config/site";

const pages = ["/", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap((page) =>
    locales.map((l) => ({
      url: `${site.url}${localePath(l, page)}`,
      changeFrequency: "monthly" as const,
      priority: page === "/" ? 1 : 0.3,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${site.url}${localePath(x, page)}`])) },
    })),
  );
}
