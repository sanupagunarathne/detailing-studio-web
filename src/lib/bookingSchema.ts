import { z } from "zod";
import { appliesTo, getServiceType, serviceTypes, vehicleTypes } from "@/data/services";

export const timeSlots = ["morning", "midday", "afternoon"] as const;
export type TimeSlot = (typeof timeSlots)[number];

const typeIds = serviceTypes.map((s) => s.id) as [string, ...string[]];
const text = (max: number) =>
  z
    .string()
    .transform((s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim())
    .pipe(z.string().max(max));

/** What the booking form sends. Checked again on the server; the database checks it a third time. */
export const bookingInput = z
  .object({
    vehicleType: z.enum(vehicleTypes),
    makeModel: text(80).pipe(z.string().min(1)),
    name: text(80).pipe(z.string().min(1)),
    phone: z
      .string()
      .max(24)
      .transform((s) => {
        const plus = s.trim().startsWith("+");
        const digits = s.replace(/\D/g, "");
        return (plus ? "+" : "") + digits;
      })
      .pipe(z.string().regex(/^\+?[0-9]{9,15}$/)),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.enum(timeSlots),
    services: z
      .array(z.object({ type: z.enum(typeIds), options: z.array(z.string().max(40)).max(20) }))
      .max(serviceTypes.length),
    notes: text(600).optional().default(""),
    locale: z.enum(["en", "si", "ta"]).default("en"),
    // Spam checks: a hidden field people never see, and the time the form was opened
    website: z.string().max(200).optional().default(""),
    startedAt: z.number().int().nonnegative(),
  })
  .superRefine((v, ctx) => {
    const seen = new Set<string>();
    for (const [i, s] of v.services.entries()) {
      if (seen.has(s.type)) ctx.addIssue({ code: "custom", path: ["services", i], message: "repeated" });
      seen.add(s.type);
      const type = getServiceType(s.type as never);
      if (!appliesTo(type, v.vehicleType)) ctx.addIssue({ code: "custom", path: ["services", i], message: "vehicle" });
      const allowed = new Set(type.groups.flatMap((g) => g.options).filter((o) => appliesTo(o, v.vehicleType)).map((o) => o.id));
      for (const o of s.options) if (!allowed.has(o)) ctx.addIssue({ code: "custom", path: ["services", i], message: "option" });
    }
  });

export type BookingInput = z.input<typeof bookingInput>;

/** Reasons a booking can be refused, shared by the API and the form. */
export const bookingErrors = [
  "invalid",
  "spam",
  "rate_limited",
  "past_date",
  "too_far",
  "closed",
  "blocked",
  "day_full",
  "slot_full",
  "duplicate",
  "unavailable",
] as const;
export type BookingError = (typeof bookingErrors)[number];
