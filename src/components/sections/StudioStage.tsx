import type { Dictionary } from "@/i18n";

/**
 * The shared stage behind sections 1–6.
 * Phone: sticky in the top half, text scrolls below it.
 * Desktop: sticky full screen, car framed on the right, text on the left.
 *
 * Stage 1: still placeholder only. The 3D car is added in stage 2.
 */
export function StudioStage({ dict }: { dict: Dictionary }) {
  return (
    <div
      aria-hidden={false}
      className="sticky top-[var(--header-h)] z-20 h-[46svh] overflow-hidden bg-ink lg:top-0 lg:z-0 lg:-mb-[100svh] lg:h-svh"
    >
      <div className="absolute inset-0 lg:left-[36%]">
        {/* Softbox reflection */}
        <div className="absolute left-[8%] right-[8%] top-[14%] h-px bg-gradient-to-r from-transparent via-paper/40 to-transparent" />
        <div className="absolute left-[18%] right-[18%] top-[16%] h-8 bg-gradient-to-b from-paper/[0.05] to-transparent blur-md" />
        {/* Floor */}
        <div className="absolute inset-x-0 bottom-0 top-[62%] bg-[radial-gradient(ellipse_50%_40%_at_50%_10%,rgba(247,248,246,0.07),transparent_70%)]" />
        <div className="absolute left-[6%] right-[6%] top-[62%] h-px bg-gradient-to-r from-transparent via-paper/15 to-transparent" />
        {/* Car footprint */}
        <div className="absolute left-1/2 top-[50%] h-[18%] w-[66%] -translate-x-1/2 rounded-[50%] bg-graphite/80 blur-2xl" />
        <p
          role="img"
          aria-label={dict.a11y.placeholderStage}
          className="absolute bottom-5 right-5 max-w-[16rem] border border-paper/15 px-3 py-2 text-xs leading-snug text-mist lg:bottom-10 lg:right-12"
        >
          {dict.a11y.placeholderStage}
        </p>
      </div>
    </div>
  );
}
