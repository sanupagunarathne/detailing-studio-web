"use client";

import { Container } from "@/components/ui/Container";
import { useSelection } from "@/components/selection/SelectionProvider";
import {
  appliesTo,
  getServiceType,
  serviceTypes,
  vehicleTypes,
  type ServiceTypeId,
} from "@/data/services";
import type { Dictionary } from "@/i18n";

type PickerText = Pick<Dictionary, "picker" | "serviceTypes" | "groups" | "options" | "vehicles">;

export function ServicePicker({ t }: { t: PickerText }) {
  const sel = useSelection();
  const available = serviceTypes.filter((s) => appliesTo(s, sel.vehicle));
  const main = sel.types[0];
  const addable = available.filter((s) => !sel.types.includes(s.id));

  return (
    <section id="choose" aria-labelledby="choose-title" className="relative z-10">
      <Container className="grid grid-cols-12 gap-x-6 py-16 lg:min-h-svh lg:py-[calc(var(--header-h)+4rem)]">
        <div className="col-span-12 lg:col-span-5 xl:col-span-4">
          <p className="eyebrow">
            <span className="tabular-nums text-paper">{t.picker.index}</span>
            <span className="h-px w-8 bg-paper/25" />
            <span>{t.picker.label}</span>
          </p>
          <h2 id="choose-title" className="mt-6 text-title font-normal text-balance">
            {t.picker.title}
          </h2>
          <p className="mt-6 text-[1.05rem] leading-relaxed text-mist">{t.picker.body}</p>

          <fieldset className="mt-10">
            <legend className="text-sm font-medium text-paper">{t.picker.vehicle}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {vehicleTypes.map((v) => (
                <Chip
                  key={v}
                  name="picker-vehicle"
                  checked={sel.vehicle === v}
                  onChange={() => sel.setVehicle(v)}
                  label={t.vehicles[v]}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="text-sm font-medium text-paper">{t.picker.mainService}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {available.map((s) => (
                <Chip
                  key={s.id}
                  name="picker-main"
                  checked={main === s.id}
                  onChange={() => sel.setMain(s.id)}
                  label={t.serviceTypes[s.id]}
                />
              ))}
            </div>
          </fieldset>

          <div className="mt-8 space-y-8">
            {sel.types.map((typeId, i) => (
              <TypeOptions key={typeId} typeId={typeId} isMain={i === 0} t={t} />
            ))}
          </div>

          {addable.length > 0 && (
            <div className="mt-8">
              <p className="text-sm font-medium text-paper">{t.picker.addAnother}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {addable.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => sel.addType(s.id)}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xs border border-dashed border-paper/30 px-3.5 text-sm text-paper/85 hover:border-paper/70 hover:text-paper"
                  >
                    <PlusIcon />
                    {t.serviceTypes[s.id]}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href="#booking" className="btn btn-primary">
              {t.picker.continue}
            </a>
            <p className="text-sm text-mist">{t.picker.priceNote}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}

function TypeOptions({ typeId, isMain, t }: { typeId: ServiceTypeId; isMain: boolean; t: PickerText }) {
  const sel = useSelection();
  const type = getServiceType(typeId);
  const chosen = sel.chosen[typeId];

  return (
    <div className="border-t border-paper/15 pt-5">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-lg font-medium">{t.serviceTypes[typeId]}</h3>
        {!isMain && (
          <button
            type="button"
            onClick={() => sel.removeType(typeId)}
            className="link text-sm"
            aria-label={`${t.picker.remove}: ${t.serviceTypes[typeId]}`}
          >
            {t.picker.remove}
          </button>
        )}
      </div>
      {type.groups.map((g) => {
        const options = g.options.filter((o) => appliesTo(o, sel.vehicle));
        if (!options.length) return null;
        return (
          <fieldset key={g.id} className="mt-4">
            <legend className="text-xs uppercase tracking-[0.12em] text-mist">{t.groups[g.id]}</legend>
            <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
              {options.map((o) => (
                <li key={o.id}>
                  <OptionRow
                    type={g.kind === "single" ? "radio" : "checkbox"}
                    name={`${typeId}-${g.id}`}
                    checked={chosen.includes(o.id)}
                    onChange={() => sel.toggle(typeId, g.id, o.id)}
                    label={t.options[o.id]}
                  />
                </li>
              ))}
            </ul>
          </fieldset>
        );
      })}
    </div>
  );
}

function Chip({
  name,
  checked,
  onChange,
  label,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <label className="relative cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="inline-flex min-h-10 items-center rounded-xs border border-paper/20 px-3.5 text-sm text-paper/85 transition-colors peer-checked:border-green peer-checked:bg-green peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green hover:border-paper/50">
        {label}
      </span>
    </label>
  );
}

function OptionRow({
  type,
  name,
  checked,
  onChange,
  label,
}: {
  type: "checkbox" | "radio";
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-paper/[0.08] py-2 text-[0.95rem]">
      <input type={type} name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={`grid size-4 shrink-0 place-items-center border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green ${
          type === "radio" ? "rounded-full" : "rounded-[1px]"
        } ${checked ? "border-green bg-green" : "border-paper/40"}`}
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="size-3 text-ink" fill="none" stroke="currentColor" strokeWidth="1.8">
            {type === "radio" ? <circle cx="6" cy="6" r="1.6" fill="currentColor" stroke="none" /> : <path d="M2.5 6.2l2.3 2.3 4.7-5" />}
          </svg>
        )}
      </span>
      <span className={checked ? "text-paper" : "text-mist"}>{label}</span>
    </label>
  );
}

function PlusIcon() {
  return (
    <svg aria-hidden viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.3">
      <path d="M6 1.5v9M1.5 6h9" />
    </svg>
  );
}
