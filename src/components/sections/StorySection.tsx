import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";

/** Text column for the sections that sit on the shared 3D stage (Polish, Ceramic, PPF). */
export function StorySection({
  id,
  index,
  label,
  title,
  body,
  note,
  children,
  className = "lg:min-h-[140svh]",
}: {
  id: string;
  index: string;
  label: string;
  title: string;
  body: string;
  note?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`relative z-10 ${className}`}>
      <Container className="grid grid-cols-12 gap-x-6 py-16 lg:sticky lg:top-0 lg:min-h-svh lg:items-center lg:py-0">
        <div className="col-span-12 lg:col-span-4">
          <p className="eyebrow">
            <span className="tabular-nums text-paper">{index}</span>
            <span className="h-px w-8 bg-paper/25" />
            <span>{label}</span>
          </p>
          <h2 id={`${id}-title`} className="mt-6 text-title font-normal text-balance">
            {title}
          </h2>
          <p className="mt-6 text-[1.05rem] leading-relaxed text-mist">{body}</p>
          {note && <p className="mt-5 border-l border-green pl-4 text-[0.95rem] leading-relaxed text-paper/85">{note}</p>}
          {children}
        </div>
      </Container>
    </section>
  );
}
