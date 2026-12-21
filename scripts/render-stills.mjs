/**
 * Renders the still images shown before the 3D studio loads (and kept if WebGL fails).
 * Needs the site running on http://localhost:3000 and Playwright installed.
 *
 *   npm run build && npm start   (in another terminal)
 *   node scripts/render-stills.mjs
 */
import { createRequire } from "node:module";
import sharp from "sharp";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

// Box sizes: 0.9 aspect, so the image is tall enough for every layout.
const targets = [
  { file: "public/images/studio-still.webp", width: 1100, height: 1222 }, // box 640 px and wider
  { file: "public/images/studio-still-narrow.webp", width: 600, height: 667 }, // phones
];

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const t of targets) {
  const page = await browser.newPage({ viewport: { width: t.width, height: t.height }, deviceScaleFactor: 1 });
  await page.goto("http://localhost:3000/?capture", { waitUntil: "load" });
  await page.addStyleTag({
    content: `[data-stage-box]{position:fixed!important;inset:0!important;width:${t.width}px!important;height:${t.height}px!important;z-index:9999;mask-image:none!important}
              [data-stage-box] img,[data-stage-box] [role=img]{display:none!important}`,
  });
  await page.waitForFunction(() => window.__studioReady === true, null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  const size = await page.evaluate(() => {
    const c = document.querySelector("[data-stage-box] canvas");
    return [c.width, c.height];
  });
  if (size[0] !== t.width || size[1] !== t.height) throw new Error(`canvas is ${size}, expected ${t.width}x${t.height}`);
  const dataUrl = await page.evaluate(() => document.querySelector("[data-stage-box] canvas").toDataURL("image/png"));
  const png = Buffer.from(dataUrl.split(",")[1], "base64");
  await sharp(png).webp({ quality: 82 }).toFile(t.file);
  console.log("wrote", t.file);
  await page.close();
}
await browser.close();
