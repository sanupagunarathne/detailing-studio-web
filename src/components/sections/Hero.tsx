import { Container } from "@/components/ui/Container";
import { site } from "@/config/site";
import type { Dictionary } from "@/i18n";
import { fill } from "@/lib/format";
import { whatsappUrl } from "@/lib/whatsapp";

export function Hero({ dict }: { dict: Dictionary }) {
  return (
    <section aria-labelledby="hero-title" className="relative z-10 lg:min-h-svh">
      <Container className="grid grid-cols-12 gap-x-6 pb-20 pt-10 lg:min-h-svh lg:items-center lg:pb-0 lg:pt-[var(--header-h)]">
        <div className="col-span-12 lg:col-span-5">
          <h1 id="hero-title" className="text-display font-normal text-balance">
            {dict.hero.title}
          </h1>
          <p className="mt-6 max-w-[34rem] text-[1.05rem] leading-relaxed text-mist lg:mt-8 lg:text-lg">
            {dict.hero.body}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#booking" className="btn btn-primary">
              {dict.hero.book}
            </a>
            <a
              href={whatsappUrl(site.whatsapp, fill(dict.whatsappMessage.general, { brand: site.name }))}
              className="btn btn-secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              {dict.hero.whatsapp}
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
