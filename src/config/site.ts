/**
 * Business details in one place.
 * Everything here is a PLACEHOLDER until you replace it.
 * Set `detailsAreReal` to true once name, address, phone and hours are real:
 * only then is LocalBusiness structured data published for search engines.
 */
export const site = {
  detailsAreReal: false,

  name: "Your Brand",
  /** Path to a logo in /public, e.g. "/images/logo.svg". null shows the name as text. */
  logo: null as string | null,

  /** Public website address, used for the sitemap and links. No trailing slash. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  /** Shown on the page. */
  phoneDisplay: "+94 00 000 0000",
  /** Used for tel: links. Digits with country code. */
  phoneE164: "+94000000000",
  /** WhatsApp number: country code and number, digits only, no + or spaces. */
  whatsapp: "94000000000",
  email: null as string | null,

  address: {
    street: "Street address",
    locality: "Kurunegala",
    region: "North Western Province",
    postalCode: "60000",
    country: "LK",
  },
  /** Map coordinates for search engines. Add when the address is real. */
  geo: null as { lat: number; lng: number } | null,
  /** Link to the location on a map, or null. */
  mapUrl: null as string | null,

  /** Opening hours. Days: mon tue wed thu fri sat sun. Times in 24h. */
  hours: [
    { days: ["mon", "tue", "wed", "thu", "fri", "sat"], opens: "08:00", closes: "17:30" },
  ] as { days: Day[]; opens: string; closes: string }[],

  /** Social links. null hides a link. */
  social: {
    facebook: null as string | null,
    instagram: null as string | null,
    tiktok: null as string | null,
    youtube: null as string | null,
  },
} as const;

export type Day = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
