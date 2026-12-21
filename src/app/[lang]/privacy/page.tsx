import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { SiteHeader } from "@/components/sections/SiteHeader";
import { isLocale, locales, localePath } from "@/config/locales";
import { getDictionary } from "@/i18n";

const UPDATED = "2026-12-21";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return { title: dict.privacy.title, alternates: {
      canonical: localePath(lang, "/privacy"),
      languages: { ...Object.fromEntries(locales.map((l) => [l, localePath(l, "/privacy")])), "x-default": localePath("en", "/privacy") },
    },
  };
}

export default async function Privacy({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.privacy;
  return (
    <>
      <SiteHeader dict={dict} lang={lang} />
      <main id="main" className="pt-[var(--header-h)]">
        <Container className="grid grid-cols-12 gap-x-6 py-20 lg:py-32">
          <div className="col-span-12 lg:col-span-7 lg:col-start-3">
            <h1 className="text-title font-normal">{t.title}</h1>
            <p className="mt-4 text-sm text-mist">{t.updated}: {UPDATED}</p>
            {t.sections.map((s) => (
              <section key={s.h} className="rule mt-10 pt-8">
                <h2 className="text-lg font-medium">{s.h}</h2>
                <p className="mt-3 leading-relaxed text-mist">{s.p}</p>
              </section>
            ))}
            <Link href={localePath(lang)} className="link mt-12 inline-block">{t.back}</Link>
          </div>
        </Container>
      </main>
      <SiteFooter dict={dict} lang={lang} />
    </>
  );
}
