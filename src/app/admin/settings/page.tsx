import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/adminSession";
import { supabaseAdmin } from "@/lib/server/supabase";
import { blockDate, saveSettings, unblockDate } from "../actions";
import { AdminMain, AdminNav } from "../AdminNav";

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function AdminSettingsPage() {
  return (
    <>
      <AdminNav current="/admin/settings" />
      <AdminMain title="Days and limits">
        <Suspense fallback={<p className="text-mist">Loading</p>}>
          <Settings />
        </Suspense>
      </AdminMain>
    </>
  );
}

async function Settings() {
  await requireAdmin();
  const db = supabaseAdmin();
  const [{ data: s, error }, { data: blocked }] = await Promise.all([
    db.from("settings").select("*").eq("id", true).maybeSingle(),
    db.from("blocked_dates").select("*").order("day"),
  ]);
  if (error || !s) return <p role="alert" className="text-[#f08a94]">Could not load the settings. Check the Supabase settings.</p>;

  return (
    <div className="grid gap-16 lg:grid-cols-2">
      <section aria-labelledby="limits-title">
        <h2 id="limits-title" className="text-xl">Limits</h2>
        <p className="mt-2 text-sm text-mist">Requests that would go over these limits are refused, and the booking form shows the time as full.</p>
        <form action={saveSettings} className="mt-6 grid gap-5">
          <NumberField name="daily_limit" label="Bookings per day" value={s.daily_limit} max={100} />
          <NumberField name="slot_capacity" label="Bookings per time of day (morning, midday, afternoon)" value={s.slot_capacity} max={50} />
          <NumberField name="booking_days_ahead" label="How many days ahead people can book" value={s.booking_days_ahead} min={1} max={365} />
          <fieldset>
            <legend className="text-sm font-medium">Closed every week on</legend>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {weekdays.map((d, i) => (
                <label key={d} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="closed_weekdays" value={i} defaultChecked={s.closed_weekdays.includes(i)} className="size-4 accent-[#1E9E5A]" />
                  {d}
                </label>
              ))}
            </div>
          </fieldset>
          <button className="btn btn-primary justify-self-start">Save limits</button>
        </form>
      </section>

      <section aria-labelledby="blocked-title">
        <h2 id="blocked-title" className="text-xl">Closed dates</h2>
        <p className="mt-2 text-sm text-mist">Holidays and other days off. Existing bookings on these days are kept; check them on the bookings page.</p>
        <form action={blockDate} className="mt-6 grid gap-4 sm:grid-cols-[auto_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="block-day" className="text-sm font-medium">Date</label>
            <input id="block-day" name="day" type="date" required className="field mt-2" />
          </div>
          <div>
            <label htmlFor="block-note" className="text-sm font-medium">Note, optional</label>
            <input id="block-note" name="note" maxLength={200} className="field mt-2" placeholder="For example, Vesak" />
          </div>
          <button className="btn btn-secondary">Close this date</button>
        </form>
        <ul className="mt-8 divide-y divide-paper/10 border-y border-paper/10">
          {!blocked?.length && <li className="py-4 text-sm text-mist">No closed dates.</li>}
          {blocked?.map((b: { day: string; note: string | null }) => (
            <li key={b.day} className="flex items-center gap-4 py-3">
              <span className="tabular-nums">{b.day}</span>
              <span className="text-sm text-mist">{b.note}</span>
              <form action={unblockDate} className="ml-auto">
                <input type="hidden" name="day" value={b.day} />
                <button className="text-sm text-mist underline underline-offset-4 hover:text-paper">Open again</button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function NumberField({ name, label, value, min = 0, max }: { name: string; label: string; value: number; min?: number; max: number }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">{label}</label>
      <input id={name} name={name} type="number" inputMode="numeric" min={min} max={max} defaultValue={value} required className="field mt-2 max-w-40" />
    </div>
  );
}
