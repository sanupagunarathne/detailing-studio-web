import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Hanken_Grotesk, Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import { isLocale, locales, localePath } from "@/config/locales";
import { site } from "@/config/site";
import { getDictionary } from "@/i18n";

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
});
// Only downloaded on the Sinhala and Tamil pages.
const sinhala = Noto_Sans_Sinhala({
  subsets: ["sinhala"],
  variable: "--font-sinhala",
  display: "swap",
  preload: false,
});
const tamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  variable: "--font-tamil",
  display: "swap",
  preload: false,
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#0A0B0A",
  colorScheme: "dark",
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: `${site.name} | ${dict.meta.title}`, template: `%s | ${site.name}` },
    description: dict.meta.description,
    alternates: {
      canonical: localePath(lang),
      languages: Object.fromEntries(locales.map((l) => [l, localePath(l)])),
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: `${site.name} | ${dict.meta.title}`,
      description: dict.meta.description,
      locale: lang === "en" ? "en_LK" : lang === "si" ? "si_LK" : "ta_LK",
    },
    icons: { icon: "/favicon.ico" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const fontVars = [hanken.variable, lang === "si" ? sinhala.variable : "", lang === "ta" ? tamil.variable : ""]
    .filter(Boolean)
    .join(" ");
  return (
    <html lang={lang} className={`${fontVars} antialiased`}>
      <body className="min-h-dvh bg-ink text-paper">{children}</body>
    </html>
  );
}
