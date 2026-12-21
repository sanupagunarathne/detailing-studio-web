"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import type { DayAvailability } from "@/app/api/availability/route";
import { useSelection } from "@/components/selection/SelectionProvider";
import { vehicleTypes, type VehicleType } from "@/data/services";
import { timeSlots, type BookingError, type TimeSlot } from "@/lib/bookingSchema";
import type { Dictionary } from "@/i18n";
import { fill } from "@/lib/format";
import { bookingMessage, whatsappUrl } from "@/lib/whatsapp";

type Text = Pick<Dictionary, "booking" | "vehicles" | "serviceTypes" | "options" | "whatsappMessage">;

type Values = {
  makeModel: string;
  name: string;
  phone: string;
  date: string;
  time: TimeSlot | "";
  notes: string;
};
type Errors = Partial<Record<keyof Values, string>>;
type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "saved"; reference: string; url: string }
  | { kind: "refused"; error: BookingError; url: string };

const noopSubscribe = () => () => {};

/** Today in Sri Lanka, as YYYY-MM-DD. */
function todayColombo(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date());
}

export function BookingForm({
  t,
  brand,
  whatsapp,
  phoneDisplay,
}: {
  t: Text;
  brand: string;
  whatsapp: string;
  phoneDisplay: string;
}) {
  const sel = useSelection();
  const b = t.booking;
  const [values, setValues] = useState<Values>({ makeModel: "", name: "", phone: "", date: "", time: "", notes: "" });
  const [errors, setErrors] = useState<Errors>({});
  // Today's date is only known in the browser; the server renders without a minimum.
  const minDate = useSyncExternalStore(noopSubscribe, todayColombo, () => "");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [day, setDay] = useState<DayAvailability | null>(null);
  // When the form was first touched; very fast submissions are treated as spam
  const startedAt = useRef(0);
  const statusRef = useRef<HTMLDivElement>(null);

  // Ask which times are still free on the chosen day
  useEffect(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) return;
    const ctrl = new AbortController();
    fetch(`/api/availability?from=${values.date}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { days?: DayAvailability[] } | null) => setDay(j?.days?.[0] ?? null))
      .catch(() => {});
    return () => ctrl.abort();
  }, [values.date]);
  const dayInfo = day && day.day === values.date ? day : null;
  const slotFull = (slot: TimeSlot) => !!dayInfo && (dayInfo.status !== "open" || dayInfo.full_slots.includes(slot));

  const set = <K extends keyof Values>(k: K, v: Values[K]) => {
    if (!startedAt.current) startedAt.current = Date.now();
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const serviceLines = sel.effective.map(
    (e) => `${t.serviceTypes[e.type]}${e.options.length ? `: ${e.options.map((o) => t.options[o]).join(", ")}` : ""}`,
  );

  function validate(): Errors {
    const e: Errors = {};
    if (!values.makeModel.trim()) e.makeModel = b.errors.required;
    if (!values.name.trim()) e.name = b.errors.required;
    const digits = values.phone.replace(/\D/g, "");
    if (digits.length < 9 || digits.length > 15) e.phone = b.errors.phone;
    if (!values.date || (minDate && values.date < minDate)) e.date = b.errors.date;
    if (!values.time) e.time = b.errors.required;
    return e;
  }

  function message(reference?: string) {
    return bookingMessage(t.whatsappMessage, brand, {
      vehicle: `${t.vehicles[sel.vehicle]}, ${values.makeModel.trim()}`,
      name: values.name.trim(),
      phone: values.phone.trim(),
      date: values.date,
      time: values.time ? b.times[values.time] : "",
      services: serviceLines,
      notes: values.notes,
      reference,
    });
  }

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (status.kind === "sending") return;
    const e = validate();
    setErrors(e);
    const firstInvalid = (Object.keys(e) as (keyof Values)[])[0];
    if (firstInvalid) {
      document.getElementById(`booking-${firstInvalid}`)?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    const form = new FormData(ev.currentTarget);
    let result: { ok: true; reference: string } | { ok: false; error: BookingError };
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleType: sel.vehicle,
          makeModel: values.makeModel,
          name: values.name,
          phone: values.phone,
          date: values.date,
          time: values.time,
          services: sel.effective,
          notes: values.notes,
          locale: document.documentElement.lang || "en",
          website: String(form.get("website") ?? ""),
          startedAt: startedAt.current || Date.now(),
        }),
      });
      result = await res.json().catch(() => ({ ok: false, error: "unavailable" as const }));
    } catch {
      result = { ok: false, error: "unavailable" };
    }

    if (result.ok) {
      // Saved first; then WhatsApp opens with the reference written in
      const url = whatsappUrl(whatsapp, message(result.reference));
      setStatus({ kind: "saved", reference: result.reference, url });
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      setStatus({ kind: "refused", error: result.error, url: whatsappUrl(whatsapp, message()) });
      if (result.error === "slot_full") setDay(null);
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-12">
      <form noValidate onSubmit={onSubmit} className="col-span-12 lg:col-span-7" aria-describedby="booking-confirm-note">
        <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
          <Field label={b.fields.vehicleType} id="booking-vehicle">
            <select
              id="booking-vehicle"
              className="field"
              value={sel.vehicle}
              onChange={(e) => sel.setVehicle(e.target.value as VehicleType)}
            >
              {vehicleTypes.map((v) => (
                <option key={v} value={v}>{t.vehicles[v]}</option>
              ))}
            </select>
          </Field>
          <Field label={b.fields.makeModel} id="booking-makeModel" error={errors.makeModel} required={b.required}>
            <input
              id="booking-makeModel"
              className="field"
              autoComplete="off"
              placeholder={b.fields.makeModelHint}
              value={values.makeModel}
              onChange={(e) => set("makeModel", e.target.value)}
              maxLength={80}
              aria-invalid={!!errors.makeModel}
              aria-describedby={errors.makeModel ? "booking-makeModel-error" : undefined}
              required
            />
          </Field>
          <Field label={b.fields.name} id="booking-name" error={errors.name} required={b.required}>
            <input
              id="booking-name"
              className="field"
              autoComplete="name"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              maxLength={80}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "booking-name-error" : undefined}
              required
            />
          </Field>
          <Field label={b.fields.phone} id="booking-phone" error={errors.phone} hint={b.fields.phoneHint} required={b.required}>
            <input
              id="booking-phone"
              className="field"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(e) => set("phone", e.target.value)}
              maxLength={20}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? "booking-phone-error" : "booking-phone-hint"}
              required
            />
          </Field>
          <Field label={b.fields.date} id="booking-date" error={errors.date} required={b.required}>
            <input
              id="booking-date"
              className="field"
              type="date"
              min={minDate || undefined}
              value={values.date}
              onChange={(e) => set("date", e.target.value)}
              aria-invalid={!!errors.date}
              aria-describedby={errors.date ? "booking-date-error" : undefined}
              required
            />
          </Field>
          <fieldset aria-describedby={errors.time ? "booking-time-error" : undefined}>
            <legend className="text-sm font-medium">
              {b.fields.time} <span className="font-normal text-mist">({b.required})</span>
            </legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {timeSlots.map((slot, i) => (
                <label key={slot} className="relative cursor-pointer">
                  <input
                    id={i === 0 ? "booking-time" : undefined}
                    type="radio"
                    name="booking-time"
                    value={slot}
                    checked={values.time === slot}
                    onChange={() => set("time", slot)}
                    disabled={slotFull(slot)}
                    aria-describedby={slotFull(slot) ? `booking-time-${slot}-full` : undefined}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-12 items-center justify-center rounded-xs border border-slate bg-graphite px-2 text-center text-sm text-paper/85 peer-checked:border-green peer-checked:bg-green peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green peer-disabled:cursor-not-allowed peer-disabled:border-slate/50 peer-disabled:bg-transparent peer-disabled:text-mist/70 peer-disabled:line-through">
                    {b.times[slot]}
                    {slotFull(slot) && <span id={`booking-time-${slot}-full`} className="ml-1.5 text-xs">({b.full})</span>}
                  </span>
                </label>
              ))}
            </div>
            {dayInfo && dayInfo.status !== "open" && <p className="mt-2 text-sm text-mist">{b.dayNotOpen}</p>}
            {errors.time && <p id="booking-time-error" className="mt-2 text-sm text-[#f08a94]">{errors.time}</p>}
          </fieldset>
          <div className="sm:col-span-2">
            <Field label={b.fields.notes} id="booking-notes" hint={b.fields.notesHint}>
              <textarea
                id="booking-notes"
                className="field min-h-28 resize-y"
                value={values.notes}
                onChange={(e) => set("notes", e.target.value)}
                maxLength={600}
                aria-describedby="booking-notes-hint"
              />
            </Field>
          </div>
        </div>
        {/* Hidden from people and screen readers; bots tend to fill it in */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <button type="submit" className="btn btn-primary" disabled={status.kind === "sending"} aria-busy={status.kind === "sending"}>
            {status.kind === "sending" ? b.sending : b.submit}
          </button>
          <p id="booking-confirm-note" className="text-sm text-mist">{b.confirmNote}</p>
        </div>
        <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="mt-8 outline-none">
          {status.kind === "saved" && (
            <div className="border-l-2 border-green pl-4">
              <p className="text-paper">{fill(b.saved, { reference: status.reference, phone: phoneDisplay })}</p>
              <p className="mt-2 text-sm text-mist">{b.confirmNote}</p>
              <a href={status.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-5">{b.openWhatsapp}</a>
            </div>
          )}
          {status.kind === "refused" && (
            <div className="border-l-2 border-[#f08a94] pl-4">
              <p className="text-paper">{b.refused[status.error]}</p>
              {(status.error === "unavailable" || status.error === "rate_limited") && (
                <a href={status.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary mt-5">{b.sendOnWhatsapp}</a>
              )}
            </div>
          )}
        </div>
      </form>

      <aside aria-labelledby="booking-summary-title" className="col-span-12 lg:col-span-4 lg:col-start-9">
        <div className="border border-paper/15 p-6 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          <h3 id="booking-summary-title" className="text-sm font-medium uppercase tracking-[0.12em] text-mist">{b.summary}</h3>
          <dl className="mt-5 space-y-4 text-[0.95rem]">
            <SummaryRow label={b.fields.vehicleType}>
              {t.vehicles[sel.vehicle]}{values.makeModel.trim() ? `, ${values.makeModel.trim()}` : ""}
            </SummaryRow>
            <SummaryRow label={b.fields.date}>
              {[values.date, values.time ? b.times[values.time] : ""].filter(Boolean).join(", ") || "—"}
            </SummaryRow>
            <SummaryRow label={b.services}>
              {serviceLines.length ? (
                <ul className="space-y-1.5">
                  {serviceLines.map((l) => <li key={l}>{l}</li>)}
                </ul>
              ) : (
                b.noServices
              )}
            </SummaryRow>
          </dl>
          <a href="#choose" className="link mt-6 inline-block text-sm">{b.edit}</a>
        </div>
      </aside>
    </div>
  );
}

function Field({
  label,
  id,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  required?: string;
  children: ReactNode;
}) {
  const fallback = useId();
  const base = id || fallback;
  return (
    <div>
      <label htmlFor={base} className="text-sm font-medium">
        {label} {required && <span className="font-normal text-mist">({required})</span>}
      </label>
      <div className="mt-2">{children}</div>
      {hint && !error && <p id={`${base}-hint`} className="mt-1.5 text-sm text-mist">{hint}</p>}
      {error && <p id={`${base}-error`} className="mt-1.5 text-sm text-[#f08a94]">{error}</p>}
    </div>
  );
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t border-paper/10 pt-4">
      <dt className="text-xs text-mist">{label}</dt>
      <dd className="mt-1 text-paper">{children}</dd>
    </div>
  );
}
