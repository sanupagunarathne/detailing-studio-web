# Assets: sources, licences and credits

## 3D car

### 2026 Mercedes-Benz S-Class (W223 facelift): `public/models/s-class.glb`
- Status: **not provided yet.**
- Source: _to be recorded_
- Licence: _to be recorded and checked for commercial website use_
- Facelift check (larger grille with small star details, reshaped headlights, star tail light graphics): _pending_
- Branding: bonnet star, badges, lettering and star patterns must be hidden unless written permission is given. Number plate blank. No suggestion of endorsement.

### Fallback: "Car Concept": `public/models/car-concept.glb` (in use)
- Source: https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept
- Based on a public-domain (CC0) model by Unity Fan on Sketchfab.
- Licence: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/legalcode). Commercial use allowed with credit.
- Credit: Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH.
- The Khronos and 3D Commerce logos in the file are Khronos trademarks and are **not** covered by CC BY. They are removed.
- Changes made by `scripts/prepare-car.mjs carconcept`:
  - number plate (carried the Khronos logo) and steering-wheel emblem removed
  - Khronos logo texture removed from rims, mirrors, brakes and trim (it was used as glow)
  - Khronos and 3D Commerce logos painted out of the tyre sidewall colour and bump textures
  - paint changed to gloss black; red seats and brake callipers changed to graphite (red is kept for tail lights only)
  - steered front wheels straightened
  - textures converted to WebP, max 1024 px; meshes compressed with Meshopt
- Result: 3.04 MB. Real scale (4.36 m long), wheels on the floor, front along +Z.
- Credit is shown in the site footer.

## Images

| File | Source | Licence |
| --- | --- | --- |
| `public/images/placeholders/before.svg`, `after.svg` | Made for this project | Own work, labelled placeholders |
| `public/images/studio-still.webp`, `studio-still-narrow.webp` | Rendered from our 3D scene by `scripts/render-stills.mjs` | Derived from the car above (CC BY 4.0) |
| Kurunegala photo | _Your photo, not provided yet_ | — |

## Fonts

Hanken Grotesk, Noto Sans Sinhala, Noto Sans Tamil: SIL Open Font License 1.1, served by `next/font` from Google Fonts at build time.
