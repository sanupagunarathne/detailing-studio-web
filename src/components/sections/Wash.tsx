import { Container } from "@/components/ui/Container";
import type { Dictionary } from "@/i18n";

/**
 * Pinned for about 4.5 screen heights. Stage 3 links the camera turn
 * and the step highlight to scroll position.
 */
export function Wash({ dict }: { dict: Dictionary }) {
  const t = dict.wash;
  return (
    <section id="wash" aria-labelledby="wash-title" className="relative z-10 h-[450svh]" data-wash>
      <Container className="grid h-full grid-cols-12 gap-x-6 pt-12 lg:sticky lg:top-0 lg:h-auto lg:min-h-svh lg:items-center lg:py-0">
        <div className="col-span-12 flex flex-col max-lg:h-full lg:col-span-4">
          <p className="eyebrow">
            <span className="tabular-nums text-paper">{t.index}</span>
            <span className="h-px w-8 bg-paper/25" />
            <span>{t.label}</span>
          </p>
          <h2 id="wash-title" className="mt-6 text-title font-normal text-balance">
            {t.title}
          </h2>
          <p className="mt-6 text-[1.05rem] leading-relaxed text-mist">{t.body}</p>
          <ol className="mt-10 bg-ink max-lg:sticky max-lg:top-[calc(var(--header-h)+46svh)] max-lg:pb-6">
            {t.steps.map((s, i) => (
              <li
                key={s.title}
                data-step={i}
                data-active={i === 0 ? "true" : "false"}
                aria-current={i === 0 ? "step" : undefined}
                className="group rule relative grid grid-cols-[2.5rem_1fr] py-5"
              >
                <span
                  aria-hidden
                  className="absolute -top-px left-0 h-px w-0 bg-green transition-[width] duration-500 group-data-[active=true]:w-full motion-reduce:transition-none"
                />
                <span className="text-sm tabular-nums text-mist group-data-[active=true]:text-green">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-lg font-medium text-mist transition-colors group-data-[active=true]:text-paper">{s.title}</h3>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-mist max-lg:hidden max-lg:group-data-[active=true]:block motion-reduce:!block">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
