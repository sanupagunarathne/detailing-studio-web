import { Container } from "@/components/ui/Container";
import { equipment, equipmentGroups } from "@/data/equipment";
import type { Dictionary } from "@/i18n";

export function Equipment({ dict }: { dict: Dictionary }) {
  const t = dict.equipment;
  return (
    <section id="equipment" aria-labelledby="equipment-title" className="light-section relative z-30 bg-paper text-ink">
      <Container className="border-t border-ink/10 py-24 lg:py-36">
        <div className="grid grid-cols-12 gap-x-6">
          <div className="col-span-12 lg:col-span-4">
            <span aria-hidden className="block h-[3px] w-10 bg-red" />
            <h2 id="equipment-title" className="mt-6 text-title font-normal">{t.title}</h2>
          </div>
          <p className="col-span-12 mt-5 max-w-xl text-lg leading-relaxed text-stone lg:col-span-6 lg:col-start-6 lg:mt-14">
            {t.body}
          </p>
        </div>

        <div className="mt-16 space-y-16 lg:mt-24 lg:space-y-24">
          {equipmentGroups.map((group, gi) => {
            const items = equipment.filter((e) => e.group === group);
            const image = items.find((i) => i.image)?.image ?? null;
            return (
              <div key={group} className="grid grid-cols-12 gap-x-6 gap-y-6">
                <div className="col-span-12 md:col-span-4 lg:col-span-4">
                  <h3 className="flex items-baseline gap-3 text-xl font-medium">
                    <span className="text-sm tabular-nums text-red">{String(gi + 1).padStart(2, "0")}</span>
                    {t.groups[group]}
                  </h3>
                  <div className="mt-6 aspect-[4/3] w-full">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={image} alt="" className="size-full object-cover" loading="lazy" />
                    ) : (
                      <ImagePlaceholder label={`${t.imagePlaceholder}: ${t.groups[group]}`} />
                    )}
                  </div>
                </div>
                <ul className="col-span-12 md:col-span-8 lg:col-span-7 lg:col-start-6">
                  {items.map((item) => {
                    const text = t.items[item.id];
                    return (
                      <li key={item.id} className="grid gap-2 border-t border-ink/15 py-6 sm:grid-cols-[13rem_1fr] sm:gap-6">
                        <div>
                          <p className="font-medium">{text.name}</p>
                          <p className="mt-1 text-sm text-stone">
                            {item.confirmed && item.brand ? [item.brand, item.model].filter(Boolean).join(" ") : t.unconfirmed}
                          </p>
                        </div>
                        <p className="leading-relaxed text-ink/80">{text.body}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

function ImagePlaceholder({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="flex size-full items-end bg-[#e9ebe8] bg-[repeating-linear-gradient(135deg,transparent_0_14px,rgba(10,11,10,0.05)_14px_15px)] p-4"
    >
      <span className="bg-paper px-2 py-1 text-xs text-stone">{label}</span>
    </div>
  );
}
