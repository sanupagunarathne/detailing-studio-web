import { localePath, type Locale } from "@/config/locales";
import { site } from "@/config/site";

const dayNames = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };

/**
 * Structured data for search engines (business name, address, phone, hours).
 * Only published once `detailsAreReal` is true in src/config/site.ts,
 * so search engines never see placeholder details. No ratings or prices: we have none to show.
 */
export function LocalBusinessData({ lang, description }: { lang: Locale; description: string }) {
  if (!site.detailsAreReal) return null;
  const social = Object.values(site.social).filter(Boolean);
  const data = {
    "@context": "https://schema.org",
    "@type": "AutomotiveBusiness",
    "@id": `${site.url}/#business`,
    name: site.name,
    description,
    url: `${site.url}${localePath(lang)}`,
    telephone: site.phoneE164,
    ...(site.email ? { email: site.email } : {}),
    ...(site.logo ? { logo: `${site.url}${site.logo}`, image: `${site.url}${site.logo}` } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    ...(site.geo ? { geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng } } : {}),
    ...(site.mapUrl ? { hasMap: site.mapUrl } : {}),
    openingHoursSpecification: site.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days.map((d) => dayNames[d]),
      opens: h.opens,
      closes: h.closes,
    })),
    areaServed: { "@type": "City", name: "Kurunegala" },
    ...(social.length ? { sameAs: social } : {}),
  };
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
