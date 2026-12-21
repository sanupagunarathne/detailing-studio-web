import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Wordmark } from "@/components/ui/Wordmark";
import { localeShort, locales, localePath, type Locale } from "@/config/locales";
import type { Dictionary } from "@/i18n";

export function SiteHeader({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const home = localePath(lang);
  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[var(--header-h)] border-b border-paper/10 bg-ink">
      <a
        href="#main"
        className="sr-only-focusable absolute left-4 top-3 z-10 bg-green px-3 py-2 text-ink"
      >
        {dict.a11y.skip}
      </a>
      <Container className="flex h-full items-center justify-between gap-6">
        <Link href={home} className="shrink-0">
          <Wordmark />
        </Link>
        <nav aria-label={dict.a11y.menu} className="hidden md:block">
          <ul className="flex items-center gap-8 text-[0.92rem] text-paper/80">
            <li><a className="hover:text-paper" href="#wash">{dict.nav.services}</a></li>
            <li><a className="hover:text-paper" href="#choose">{dict.nav.choose}</a></li>
            <li><a className="hover:text-paper" href="#questions">{dict.nav.questions}</a></li>
          </ul>
        </nav>
        <div className="flex items-center gap-5">
          {locales.length > 1 && (
            <ul aria-label={dict.a11y.language} className="flex items-center gap-2.5 text-sm sm:gap-3">
              {locales.map((l) => (
                <li key={l}>
                  <a
                    href={localePath(l)}
                    lang={l}
                    aria-current={l === lang ? "true" : undefined}
                    className={`inline-flex min-h-10 items-center ${l === lang ? "text-paper" : "text-mist hover:text-paper"}`}
                  >
                    <span className="sm:hidden" aria-hidden="true">{localeShort[l]}</span>
                    <span className="max-sm:sr-only">{dict.languageNames[l]}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <a href="#booking" className="btn btn-primary min-h-10 shrink-0 whitespace-nowrap px-4 text-sm">
            <span className="sm:hidden">{dict.nav.bookShort}</span>
            <span className="max-sm:hidden">{dict.nav.bookCta}</span>
          </a>
        </div>
      </Container>
    </header>
  );
}
