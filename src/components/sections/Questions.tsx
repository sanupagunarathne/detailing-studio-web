import { Container } from "@/components/ui/Container";
import type { Dictionary } from "@/i18n";

export function Questions({ dict }: { dict: Dictionary }) {
  const t = dict.faq;
  return (
    <section id="questions" aria-labelledby="questions-title" className="light-section relative z-30 bg-paper text-ink">
      <Container className="grid grid-cols-12 gap-x-6 gap-y-10 py-24 lg:py-36">
        <h2 id="questions-title" className="col-span-12 text-title font-normal lg:col-span-4">{t.title}</h2>
        <div className="col-span-12 lg:col-span-7 lg:col-start-6">
          {t.items.map((item) => (
            <details key={item.q} className="group border-t border-ink/15 last:border-b">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {item.q}
                <svg aria-hidden viewBox="0 0 14 14" className="size-3.5 shrink-0 transition-transform group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M7 1v12M1 7h12" />
                </svg>
              </summary>
              <p className="max-w-2xl pb-7 leading-relaxed text-ink/80">{item.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
