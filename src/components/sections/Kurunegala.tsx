import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import type { Dictionary } from "@/i18n";

const PHOTO_CANDIDATES = ["kurunegala.jpg", "kurunegala.jpeg", "kurunegala.webp", "kurunegala.avif"];

function findPhoto(): string | null {
  const dir = path.join(process.cwd(), "public", "images");
  for (const f of PHOTO_CANDIDATES) if (fs.existsSync(path.join(dir, f))) return `/images/${f}`;
  return null;
}

export function Kurunegala({ dict }: { dict: Dictionary }) {
  const t = dict.kurunegala;
  const photo = findPhoto();
  return (
    <section id="kurunegala" aria-labelledby="kurunegala-title" className="relative z-30 bg-ink">
      <div className="relative h-[62svh] min-h-[420px] w-full overflow-hidden lg:h-[86svh]">
        {photo ? (
          <Image src={photo} alt={t.imageAlt} fill sizes="100vw" className="object-cover" />
        ) : (
          <div role="img" aria-label={t.placeholder} className="absolute inset-0 bg-[linear-gradient(180deg,#5d6560_0%,#7d8580_38%,#8e958f_52%,#3a403c_78%,#141615_100%)]">
            <div className="absolute inset-x-0 bottom-[22%] h-[30%] bg-[radial-gradient(ellipse_40%_60%_at_58%_100%,#2b302d,transparent_70%)] opacity-80" />
            <div className="absolute inset-x-0 top-[40%] h-[18%] bg-paper/10 blur-2xl" />
            <p className="absolute left-5 top-[18%] max-w-sm border border-paper/30 bg-ink/40 px-3 py-2 text-xs leading-snug text-paper sm:left-8 lg:left-12">
              {t.placeholder}
            </p>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-ink" />
      </div>
      <Container className="relative -mt-24 grid grid-cols-12 gap-x-6 gap-y-10 pb-24 lg:-mt-40 lg:pb-36">
        <div className="col-span-12 lg:col-span-5">
          <h2 id="kurunegala-title" className="text-title font-normal">{t.title}</h2>
          <p className="mt-6 text-lg leading-relaxed text-paper/85">{t.body}</p>
        </div>
        <ul className="col-span-12 self-end lg:col-span-6 lg:col-start-7">
          {t.facts.map((f) => (
            <li key={f} className="rule py-5 leading-relaxed text-mist">{f}</li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
