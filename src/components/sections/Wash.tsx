import { Container } from "@/components/ui/Container";
import type { Dictionary } from "@/i18n";

/**
 * Pinned for about 4.5 screen heights. Stage 3 links the camera turn
 * and the step highlight to scroll position.
 */
export function Wash({ dict }: { dict: Dictionary }) {
  const t = dict.wash;
  return (
    <section id="wash" aria-labelledby="wash-title" className="relative z-10 lg:h-[450svh]" data-wash>
      <Container className="grid grid-cols-12 gap-x-6 py-16 lg:sticky lg:top-0 lg:min-h-svh lg:items-center lg:py-0">
        <div className="col-span-12 lg:col-span-4">
          <p className="eyebrow">
            <span className="tabular-nums text-paper">{t.index}</span>
            <span className="h-px w-8 bg-paper/25" />
            <span>{t.label}</span>
          </p>
          <h2 id="wash-title" className="mt-6 text-title font-normal text-balance">
            {t.title}
          </h2>
          <p className="mt-6 text-[1.05rem] leading-relaxed text-mist">{t.body}</p>
          <ol className="mt-10">
            {t.steps.map((s, i) => (
              <li key={s.title} className="rule grid grid-cols-[2.5rem_1fr] py-5" data-step={i}>
                <span className="text-sm tabular-nums text-mist">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-lg font-medium">{s.title}</h3>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-mist">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
