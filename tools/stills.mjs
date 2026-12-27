// Photographs the 3D scene for the still pictures in public/stills and the social preview.
// Run it after changing the scene, with the site already running:
//   npm run build && npm start        then, in another window:   node tools/stills.mjs
import sharp from "sharp";
import { close, run, send, showSection } from "./chrome.mjs";

const BASE = process.argv[2] ?? "http://localhost:3000";
const SHOTS = [
  // file, section, width, height, "scene" only or the "page" over it, subject in the middle
  ["public/stills/hero-wide.webp", 0, 1600, 900, "scene", false],
  ["public/stills/hero-tall.webp", 0, 390, 844, "scene", false],
  ["public/stills/redletter.webp", 2, 1600, 700, "scene", true],
  ["public/stills/lakehouse.webp", 3, 1600, 700, "scene", true],
  ["public/stills/orders.webp", 4, 1600, 700, "scene", true],
  ["public/stills/village.webp", 5, 1600, 700, "scene", true],
  ["src/app/opengraph-image.jpg", 0, 1200, 630, "page", false],
];

for (const [file, section, width, height, what, middle] of SHOTS) {
  const phone = width < 600;
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
  await send("Page.navigate", { url: `${BASE}/` });
  await showSection(section, middle);
  if (what === "scene") await run(`document.head.insertAdjacentHTML("beforeend", "<style>header,main,footer{visibility:hidden!important}</style>")`);
  const picture = sharp(Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
  await (file.endsWith(".jpg") ? picture.jpeg({ quality: 86 }) : picture.webp({ quality: 80 })).toFile(file);
  console.log(file);
}
await close();
