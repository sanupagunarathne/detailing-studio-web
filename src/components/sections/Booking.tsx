import { Container } from "@/components/ui/Container";
import { site } from "@/config/site";
import type { Dictionary } from "@/i18n";
import { BookingForm } from "./BookingForm";

export function Booking({ dict }: { dict: Dictionary }) {
  return (
    <section id="booking" aria-labelledby="booking-title" className="relative z-30 bg-ink">
      <Container className="border-t border-paper/10 py-24 lg:py-36">
        <div className="grid grid-cols-12 gap-x-6">
          <div className="col-span-12 mb-14 lg:col-span-6 lg:mb-20">
            <p className="eyebrow">
              <span className="tabular-nums text-paper">{dict.booking.index}</span>
              <span className="h-px w-8 bg-paper/25" />
              <span>{dict.nav.booking}</span>
            </p>
            <h2 id="booking-title" className="mt-6 text-title font-normal">{dict.booking.title}</h2>
            <p className="mt-6 text-lg leading-relaxed text-mist">{dict.booking.body}</p>
          </div>
        </div>
        <BookingForm
          t={{
            booking: dict.booking,
            vehicles: dict.vehicles,
            serviceTypes: dict.serviceTypes,
            options: dict.options,
            whatsappMessage: dict.whatsappMessage,
          }}
          brand={site.name}
          whatsapp={site.whatsapp}
          phoneDisplay={site.phoneDisplay}
        />
      </Container>
    </section>
  );
}
