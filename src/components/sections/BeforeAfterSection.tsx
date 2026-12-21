import { Container } from "@/components/ui/Container";
import { placeholderGallery } from "@/data/gallery";
import type { Dictionary } from "@/i18n";
import { BeforeAfterSlider } from "./BeforeAfter";

export function BeforeAfterSection({ dict }: { dict: Dictionary }) {
  const t = dict.beforeAfter;
  return (
    <section id="results" aria-labelledby="results-title" className="light-section relative z-30 bg-paper text-ink">
      <Container className="grid grid-cols-12 gap-x-6 gap-y-10 py-24 lg:py-36">
        <div className="col-span-12 lg:col-span-3">
          <h2 id="results-title" className="text-title font-normal">{t.title}</h2>
          <p className="mt-5 leading-relaxed text-stone">{t.body}</p>
        </div>
        <div className="col-span-12 lg:col-span-9">
          <BeforeAfterSlider pairs={placeholderGallery} t={t} />
        </div>
      </Container>
    </section>
  );
}
