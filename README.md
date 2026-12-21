# Detailing studio website

Website for a vehicle detailing studio in Kurunegala, Sri Lanka.
Next.js 16, TypeScript, Tailwind CSS 4, Three.js / React Three Fiber, GSAP ScrollTrigger and Supabase.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev
```

Without the Supabase settings the site still works, but booking requests cannot be saved:
the form says so and offers WhatsApp instead.

Open http://localhost:3000. Sinhala is at `/si`, Tamil at `/ta`. Both translations still need
review by native speakers (see the top of `src/i18n/dictionaries/si.ts` and `ta.ts`).

To put the site online, follow [DEPLOY.md](DEPLOY.md).

## Where things live

| What | File |
| --- | --- |
| Business name, logo, phone, WhatsApp, address, hours, social links | `src/config/site.ts` |
| Which 3D car is shown (one line) | `src/config/car.ts` |
| Service picker options and defaults | `src/data/services.ts` |
| Equipment list (with `confirmed` flag) | `src/data/equipment.ts` |
| Placeholder before/after pairs | `src/data/gallery.ts` |
| All text | `src/i18n/dictionaries/en.ts`, `si.ts`, `ta.ts` |
| Colours and type | `src/app/[lang]/globals.css` |
| Kurunegala photo | `public/images/kurunegala.jpg` (placeholder shown if missing) |
| 3D car file | `public/models/s-class.glb` |
| Model sources and licences | `ASSETS.md` |
| Database tables, security rules and booking limits | `supabase/migrations/` |
| Booking checks (server) | `src/app/api/bookings/route.ts`, `src/lib/bookingSchema.ts` |
| Admin pages | `src/app/admin/` (sign in at `/admin`) |

## Branches

- `main`: approved releases only.
- `develop`: integration.
- `feature/<nn>-<topic>`: one per stage, merged into `develop` and then `main` after approval.
- `fix/<topic>`: corrections.

## 3D car

1. Put the source file somewhere outside `public/`.
2. Prepare it (removes logos, plate, renames materials, compresses):
   `node scripts/prepare-car.mjs carconcept path/to/CarConcept.glb`
   (the S-Class gets its own recipe in that script once the file is checked)
3. Choose it in `src/config/car.ts`.
4. Re-render the still images with the site running: `node scripts/render-stills.mjs`
5. `node scripts/inspect-model.mjs file.glb` lists nodes, materials and textures.

## Bookings and admin

- Visitors never talk to the database directly. The booking form posts to `/api/bookings`, which
  checks every field, refuses forms filled in too fast or with the hidden field filled, limits
  requests per address, and then calls the database function `create_booking`.
- `create_booking` checks closed days, blocked dates, the daily limit, the per-time limit and
  repeat requests from one phone number, one booking at a time per day, so two people cannot take
  the last place together. Visitors' database role can call it but can never read a booking.
- The admin pages (`/admin`) use the password in `ADMIN_PASSWORD` and a signed cookie that lasts
  8 hours. From there: bookings and their status, closed dates, limits, and the before/after gallery.

## 3D and speed

The 3D studio loads after the page and its still image. It pauses when off screen, lowers its
quality when the frame rate drops, and is skipped on software graphics (no graphics chip), where
the still image stays. Add `?3d` to the address to force it on for testing.

## Checks

```bash
npm run lint
npm run check:contrast
npm run build
npm run test:db   # booking rules and row-level security, needs a local Postgres (see scripts/test-db.sh)
```
