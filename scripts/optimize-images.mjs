// Turns the source PNGs in assets-src/ into small AVIF/WebP files in public/images/.
// Run with `npm run images` after replacing a screenshot or sticker.
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "assets-src");
const out = path.join(root, "public/images");

async function encode(input, outBase, width) {
  const img = sharp(input).resize({ width, withoutEnlargement: true });
  await Promise.all([
    img.clone().avif({ quality: 55, effort: 6 }).toFile(`${outBase}-${width}.avif`),
    img.clone().webp({ quality: 78, effort: 6 }).toFile(`${outBase}-${width}.webp`),
  ]);
}

// App screenshots: 1320px wide originals, shown at most ~330 CSS px wide.
await mkdir(path.join(out, "screens"), { recursive: true });
for (const file of await readdir(path.join(src, "screens"))) {
  const name = path.parse(file).name;
  // 540w covers phones at 1.75–2x, so they don't download the 720w file.
  for (const width of [360, 540, 720]) {
    await encode(path.join(src, "screens", file), path.join(out, "screens", name), width);
  }
}

// Stickers and badges: 408px squares with transparency.
await mkdir(path.join(out, "stickers"), { recursive: true });
for (const file of await readdir(path.join(src, "stickers"))) {
  const name = path.parse(file).name;
  for (const width of [160, 320]) {
    await encode(path.join(src, "stickers", file), path.join(out, "stickers", name), width);
  }
  // Full-size WebP, used as the texture of the 3D badge viewer.
  await sharp(path.join(src, "stickers", file)).webp({ quality: 85, effort: 6 }).toFile(path.join(out, "stickers", `${name}-408.webp`));
}

// App icon, favicons, and the social sharing image.
const icon = path.join(src, "app-icon.png");
await sharp(icon).resize(180).png().toFile(path.join(root, "public/apple-touch-icon.png"));
await sharp(icon).resize(32).png().toFile(path.join(root, "public/favicon-32.png"));
await sharp(icon).resize(192).png().toFile(path.join(root, "public/icon-192.png"));
await sharp(icon).resize(512).png().toFile(path.join(root, "public/icon-512.png"));
await encode(icon, path.join(out, "app-icon"), 128);
await encode(icon, path.join(out, "app-icon"), 256);
// The app's dark-mode icon, shown on the site in dark mode.
const darkIcon = path.join(src, "app-icon-dark.png");
await encode(darkIcon, path.join(out, "app-icon-dark"), 128);
await encode(darkIcon, path.join(out, "app-icon-dark"), 256);

// 1200x630 Open Graph image: icon and home screen on the brand paper color.
const shot = await sharp(path.join(src, "screens/today-light.png"))
  .resize({ width: 300 })
  .extract({ left: 0, top: 0, width: 300, height: 600 })
  .composite([{ input: Buffer.from('<svg width="300" height="600"><rect x="0" y="0" width="300" height="660" rx="44" ry="44"/></svg>'), blend: "dest-in" }])
  .png()
  .toBuffer();
const ogIcon = await sharp(icon)
  .resize(200)
  .composite([{ input: Buffer.from('<svg><rect x="0" y="0" width="200" height="200" rx="45" ry="45"/></svg>'), blend: "dest-in" }])
  .png()
  .toBuffer();
const text = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <text x="90" y="400" font-family="Helvetica Neue, Arial, sans-serif" font-size="96" font-weight="800" fill="#121317">Walk every day.</text>
  <text x="92" y="470" font-family="Helvetica Neue, Arial, sans-serif" font-size="36" fill="#121317" fill-opacity="0.68">Streaks, routes, and badges for iPhone.</text>
</svg>`);
await sharp({ create: { width: 1200, height: 630, channels: 4, background: "#F3F1EC" } })
  .composite([
    { input: text, left: 0, top: 0 },
    { input: ogIcon, left: 90, top: 110 },
    { input: shot, left: 820, top: 30 },
  ])
  .jpeg({ quality: 85 })
  .toFile(path.join(root, "public/og-image.jpg"));

console.log("Images written to public/");
