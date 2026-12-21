"use client";

import { useState } from "react";
import type { GalleryPair } from "@/data/gallery";

type Text = { before: string; after: string; control: string; placeholder: string };

export function BeforeAfterSlider({ pairs, t }: { pairs: GalleryPair[]; t: Text }) {
  const [index, setIndex] = useState(0);
  const [pos, setPos] = useState(50);
  const pair = pairs[index];
  if (!pair) return null;

  return (
    <div>
      <div className="group relative aspect-[4/3] w-full overflow-hidden bg-graphite sm:aspect-[16/9] has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-green-deep">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pair.after} alt={`${t.after}: ${pair.altAfter ?? pair.caption ?? ""}`.replace(/: $/, "")} className="absolute inset-0 size-full object-cover" loading="lazy" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pair.before} alt={`${t.before}: ${pair.altBefore ?? pair.caption ?? ""}`.replace(/: $/, "")} className="absolute inset-0 size-full object-cover" loading="lazy" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-paper" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-paper/70 bg-ink/70 text-paper">
            <svg viewBox="0 0 20 12" className="h-3 w-5" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M6 1L1 6l5 5M14 1l5 5-5 5" />
            </svg>
          </span>
        </div>
        <span className="pointer-events-none absolute left-4 top-4 bg-ink/75 px-2.5 py-1 text-xs uppercase tracking-[0.12em] text-paper">{t.before}</span>
        <span className="pointer-events-none absolute right-4 top-4 bg-ink/75 px-2.5 py-1 text-xs uppercase tracking-[0.12em] text-paper">{t.after}</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={t.control}
          aria-valuetext={`${pos}%`}
          className="absolute inset-0 size-full cursor-ew-resize opacity-0"
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-stone">{pair.placeholder ? t.placeholder : pair.caption}</p>
        {pairs.length > 1 && (
          <div className="flex gap-2">
            {pairs.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => { setIndex(i); setPos(50); }}
                aria-label={`${i + 1} / ${pairs.length}`}
                aria-current={i === index ? "true" : undefined}
                className={`h-1 w-8 ${i === index ? "bg-ink" : "bg-ink/20 hover:bg-ink/40"}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
