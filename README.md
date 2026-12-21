# Detailing studio website

Website for a vehicle detailing studio in Kurunegala, Sri Lanka.
Next.js 16, TypeScript, Tailwind CSS 4. 3D (Three.js / React Three Fiber), GSAP and Supabase are added in later stages.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Sinhala and Tamil (`/si`, `/ta`) are switched on in stage 6.

## Where things live

| What | File |
| --- | --- |
| Business name, logo, phone, WhatsApp, address, hours, social links | `src/config/site.ts` |
| Which 3D car is shown (one line) | `src/config/car.ts` |
| Service picker options and defaults | `src/data/services.ts` |
| Equipment list (with `confirmed` flag) | `src/data/equipment.ts` |
| Placeholder before/after pairs | `src/data/gallery.ts` |
| All text (English) | `src/i18n/dictionaries/en.ts` |
| Colours and type | `src/app/[lang]/globals.css` |
| Kurunegala photo | `public/images/kurunegala.jpg` (placeholder shown if missing) |
| 3D car file | `public/models/s-class.glb` |
| Model sources and licences | `ASSETS.md` |

## Branches

- `main`: approved releases only.
- `develop`: integration.
- `feature/<nn>-<topic>`: one per stage, merged into `develop` and then `main` after approval.
- `fix/<topic>`: corrections.

## Checks

```bash
npm run lint
npm run check:contrast
npm run build
```
