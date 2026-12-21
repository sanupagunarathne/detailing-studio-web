import { fill } from "./format";

export function whatsappUrl(number: string, text: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export type BookingMessageText = {
  greeting: string;
  vehicle: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  services: string;
  notes: string;
  reference: string;
};

export function bookingMessage(
  t: BookingMessageText,
  brand: string,
  d: {
    vehicle: string;
    name: string;
    phone: string;
    date: string;
    time: string;
    services: string[];
    notes?: string;
    reference?: string;
  },
): string {
  const lines = [
    fill(t.greeting, { brand }),
    "",
    `${t.vehicle}: ${d.vehicle}`,
    `${t.name}: ${d.name}`,
    `${t.phone}: ${d.phone}`,
    `${t.date}: ${d.date}`,
    `${t.time}: ${d.time}`,
  ];
  if (d.services.length) {
    lines.push(`${t.services}:`);
    for (const s of d.services) lines.push(`- ${s}`);
  }
  if (d.notes?.trim()) lines.push(`${t.notes}: ${d.notes.trim()}`);
  if (d.reference) lines.push(`${t.reference}: ${d.reference}`);
  return lines.join("\n");
}
