import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Wordmark } from "@/components/ui/Wordmark";
import { locales, localePath, type Locale } from "@/config/locales";
import { site } from "@/config/site";
import { carModel } from "@/config/car";
import type { Dictionary } from "@/i18n";
import { fill } from "@/lib/format";
import { whatsappUrl } from "@/lib/whatsapp";

export function SiteFooter({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const t = dict.footer;
  const social = Object.entries(site.social).filter(([, url]) => url) as [string, string][];
  const a = site.address;
  return (
    <footer className="relative z-30 border-t border-paper/10 bg-ink text-[0.95rem]">
      <Container className="grid grid-cols-12 gap-x-6 gap-y-12 py-20">
        <div className="col-span-12 lg:col-span-4">
          <Wordmark />
          <p className="mt-3 text-mist">{t.tagline}</p>
        </div>
        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
          <h2 className="text-xs uppercase tracking-[0.14em] text-mist">{t.contact}</h2>
          <address className="mt-4 space-y-1.5 not-italic">
            <p>{a.street}</p>
            <p>{a.locality}, {a.region}</p>
            <p className="pt-2"><a className="link" href={`tel:${site.phoneE164}`}>{site.phoneDisplay}</a></p>
            <p>
              <a
                className="link"
                href={whatsappUrl(site.whatsapp, fill(dict.whatsappMessage.general, { brand: site.name }))}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            </p>
            {site.email && <p><a className="link" href={`mailto:${site.email}`}>{site.email}</a></p>}
          </address>
        </div>
        <div className="col-span-12 sm:col-span-6 lg:col-span-2">
          <h2 className="text-xs uppercase tracking-[0.14em] text-mist">{t.hours}</h2>
          <ul className="mt-4 space-y-1.5">
            {site.hours.map((h) => (
              <li key={h.days.join()}>
                {h.days.length > 2 ? `${t.days[h.days[0]]}–${t.days[h.days[h.days.length - 1]]}` : h.days.map((d) => t.days[d]).join(", ")}
                {" "}
                <span className="tabular-nums text-mist">{h.opens}–{h.closes}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
          {social.length > 0 && (
            <>
              <h2 className="text-xs uppercase tracking-[0.14em] text-mist">{t.follow}</h2>
              <ul className="mt-4 space-y-1.5">
                {social.map(([name, url]) => (
                  <li key={name}><a className="link capitalize" href={url} rel="noopener noreferrer" target="_blank">{name}</a></li>
                ))}
              </ul>
            </>
          )}
          {locales.length > 1 && (
            <>
              <h2 className="mt-8 text-xs uppercase tracking-[0.14em] text-mist">{t.languages}</h2>
              <ul className="mt-4 flex gap-4">
                {locales.map((l) => (
                  <li key={l}><a className="link" href={localePath(l)} lang={l}>{dict.languageNames[l]}</a></li>
                ))}
              </ul>
            </>
          )}
        </div>
      </Container>
      <Container className="grid gap-4 border-t border-paper/10 py-8 text-sm text-mist lg:grid-cols-[1fr_auto]">
        <div className="space-y-2">
          <p>{t.disclaimer}</p>
          <p>
            {t.credits}: {carModel.credit}
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-x-6 gap-y-2">
          <Link className="link" href={localePath(lang, "/privacy")}>{t.privacy}</Link>
          <span>© {site.name}. {t.rights}</span>
        </div>
      </Container>
    </footer>
  );
}
