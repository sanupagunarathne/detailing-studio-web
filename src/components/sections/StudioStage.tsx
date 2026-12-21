import fs from "node:fs";
import path from "node:path";
import { StageClient } from "@/components/three/StageClient";
import type { Dictionary } from "@/i18n";

const STILL = "/images/studio-still.webp";
const STILL_NARROW = "/images/studio-still-narrow.webp";
const hasStill = fs.existsSync(path.join(process.cwd(), "public", STILL));

/**
 * The shared stage behind sections 1–6.
 * Phone: sticky in the top half, text scrolls below it.
 * Desktop: sticky full screen; the car sits in the right part, so it never covers the text.
 *
 * A still image is shown first. The 3D studio loads after it and fades in over it.
 * If WebGL is not available the still image stays.
 */
export function StudioStage({ dict }: { dict: Dictionary }) {
  return (
    <div className="sticky top-[var(--header-h)] z-20 h-[46svh] overflow-hidden bg-ink lg:top-0 lg:z-0 lg:-mb-[100svh] lg:h-svh">
      <div
        data-stage-box
        className="absolute inset-0 lg:left-[38%] lg:[mask-image:linear-gradient(to_right,transparent,#000_7%)]"
      >
        {hasStill ? (
          // Same framing as the 3D camera: full width, centred vertically.
          <picture>
            <source media="(min-width: 640px)" srcSet={STILL} width={1100} height={1222} />
            { }
            <img
              src={STILL_NARROW}
              alt={dict.a11y.stillImage}
              width={600}
              height={667}
              fetchPriority="high"
              decoding="async"
              className="absolute left-0 top-1/2 h-auto w-full -translate-y-1/2"
            />
          </picture>
        ) : (
          <div role="img" aria-label={dict.a11y.stillImage} className="absolute inset-0">
            <div className="absolute inset-x-0 bottom-0 top-[62%] bg-[radial-gradient(ellipse_50%_40%_at_50%_10%,rgba(247,248,246,0.07),transparent_70%)]" />
          </div>
        )}
        <StageClient />
      </div>
    </div>
  );
}
