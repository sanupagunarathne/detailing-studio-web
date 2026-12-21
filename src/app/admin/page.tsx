import { Suspense } from "react";
import { en } from "@/i18n/dictionaries/en";
import { requireAdmin } from "@/lib/server/adminSession";
import { supabaseAdmin } from "@/lib/server/supabase";
import { setBookingStatus } from "./actions";
import { AdminMain, AdminNav } from "./AdminNav";

type Booking = {
  id: string;
  reference: string;
  status: "pending" | "confirmed" | "done" | "cancelled";
  vehicle_type: keyof typeof en.vehicles;
  make_model: string;
  name: string;
  phone: string;
  day: string;
  time_slot: keyof typeof en.booking.times;
  services: { type: keyof typeof en.serviceTypes; options: string[] }[];
  notes: string | null;
  admin_note: string | null;
  locale: string;
  created_at: string;
};

const statusLabel = { pending: "Waiting for reply", confirmed: "Confirmed", done: "Done", cancelled: "Cancelled" };
const views = { upcoming: "Upcoming", pending: "Waiting for reply", past: "Past", all: "All" } as const;
type View = keyof typeof views;

export default function AdminBookingsPage(props: PageProps<"/admin">) {
  return (
    <>
      <AdminNav current="/admin" />
      <AdminMain title="Bookings">
        <Suspense fallback={<p className="text-mist">Loading bookings</p>}>
          <Bookings searchParams={props.searchParams} />
        </Suspense>
      </AdminMain>
    </>
  );
}

async function Bookings({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const view: View = typeof sp.view === "string" && sp.view in views ? (sp.view as View) : "upcoming";
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date());

  let q = supabaseAdmin().from("bookings").select("*").limit(200);
  if (view === "upcoming") q = q.gte("day", today).in("status", ["pending", "confirmed"]).order("day").order("time_slot");
  else if (view === "pending") q = q.eq("status", "pending").order("day").order("time_slot");
  else if (view === "past") q = q.lt("day", today).order("day", { ascending: false });
  else q = q.order("created_at", { ascending: false });
  const { data, error } = await q;

  return (
    <>
      <nav aria-label="Filter bookings" className="flex flex-wrap gap-2">
        {(Object.keys(views) as View[]).map((v) => (
          <a key={v} href={`/admin?view=${v}`} aria-current={v === view ? "page" : undefined}
            className={`rounded-xs border px-3 py-1.5 text-sm ${v === view ? "border-green bg-green text-ink" : "border-paper/20 text-paper/85 hover:border-paper/50"}`}>
            {views[v]}
          </a>
        ))}
      </nav>
      {error && <p role="alert" className="mt-6 text-[#f08a94]">Could not load bookings. Check the Supabase settings.</p>}
      {data && data.length === 0 && <p className="mt-8 text-mist">No bookings here.</p>}
      <ul className="mt-8 divide-y divide-paper/10 border-y border-paper/10">
        {(data as Booking[] | null)?.map((b) => <BookingRow key={b.id} b={b} />)}
      </ul>
    </>
  );
}

function BookingRow({ b }: { b: Booking }) {
  const digits = b.phone.replace(/\D/g, "");
  const created = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" }).format(new Date(b.created_at));
  return (
    <li className="grid gap-6 py-6 lg:grid-cols-12">
      <div className="lg:col-span-3">
        <p className="text-lg tabular-nums">{b.day} <span className="text-mist">· {en.booking.times[b.time_slot]}</span></p>
        <p className="mt-1 text-sm text-mist">Ref <span className="font-medium tracking-wider text-paper">{b.reference}</span></p>
        <p className="mt-1 text-xs text-mist">Sent {created}{b.locale !== "en" ? ` · ${b.locale}` : ""}</p>
      </div>
      <div className="lg:col-span-4">
        <p>{b.name}</p>
        <p className="mt-1 text-sm">
          <a className="link" href={`tel:${b.phone}`}>{b.phone}</a>
          {" · "}
          <a className="link" href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </p>
        <p className="mt-3 text-sm">{en.vehicles[b.vehicle_type]}, {b.make_model}</p>
        <ul className="mt-2 space-y-1 text-sm text-mist">
          {b.services.map((s) => (
            <li key={s.type}>{en.serviceTypes[s.type]}{s.options.length ? `: ${s.options.map((o) => en.options[o as keyof typeof en.options] ?? o).join(", ")}` : ""}</li>
          ))}
        </ul>
        {b.notes && <p className="mt-3 whitespace-pre-line border-l-2 border-paper/20 pl-3 text-sm">{b.notes}</p>}
      </div>
      <form action={setBookingStatus} className="grid content-start gap-3 lg:col-span-5">
        <input type="hidden" name="id" value={b.id} />
        <label className="text-sm" htmlFor={`status-${b.id}`}>Status</label>
        <select id={`status-${b.id}`} name="status" defaultValue={b.status} className="field">
          {(Object.keys(statusLabel) as Booking["status"][]).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
        </select>
        <label className="text-sm" htmlFor={`note-${b.id}`}>Private note</label>
        <textarea id={`note-${b.id}`} name="admin_note" defaultValue={b.admin_note ?? ""} maxLength={600} className="field min-h-16" />
        <button className="btn btn-secondary justify-self-start">Save</button>
      </form>
    </li>
  );
}
