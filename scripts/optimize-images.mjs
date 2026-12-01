// Turns the source PNGs in assets-src/ into small AVIF/WebP files in public/images/.
// Run with `npm run images` after replacing a screenshot or sticker.
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { contours } from "d3-contour";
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
  // The outline the 3D viewer extrudes into a solid.
  await writeFile(path.join(out, "stickers", `${name}-shape.json`), JSON.stringify(await traceShape(path.join(src, "stickers", file))));
}

/**
 * Traces a sticker's silhouette (alpha above 50%, which drops the soft drop shadow) into polygons
 * with holes, in units of the image size centred on 0 with y up, plus the colour along its rim and
 * whether it is left-right symmetric.
 */
async function traceShape(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const alpha = Float64Array.from({ length: w * h }, (_, i) => data[i * 4 + 3] / 255);
  const [multi] = contours().size([w, h]).thresholds([0.5])(alpha);
  const ringArea = (r) => Math.abs(r.reduce((s, [x, y], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * y, 0) / 2);
  const shapes = multi.coordinates
    .filter((poly) => ringArea(poly[0]) > 40) // ignore specks
    .map((poly) =>
      poly
        .filter((ring) => ringArea(ring) > 12)
        .map((ring) => simplify(ring.slice(0, -1), 0.3).flatMap(([x, y]) => [+(x / w - 0.5).toFixed(4), +(0.5 - y / h).toFixed(4)])),
    );

  // Average colour of opaque pixels within 5px of the edge.
  let r = 0, g = 0, b = 0, n = 0;
  const a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : alpha[y * w + x]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (a(x, y) < 0.95) continue;
      if (a(x - 5, y) > 0.5 && a(x + 5, y) > 0.5 && a(x, y - 5) > 0.5 && a(x, y + 5) > 0.5) continue;
      const i = (y * w + x) * 4;
      r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
    }
  const hex = (v) => Math.round(v / n).toString(16).padStart(2, "0");

  // Left-right symmetric shapes (the medals) can show the artwork, mirrored, on the back too.
  let inside = 0, differ = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const here = a(x, y) > 0.5;
      inside += here;
      differ += here !== a(w - 1 - x, y) > 0.5;
    }
  return { rim: `#${hex(r)}${hex(g)}${hex(b)}`, symmetric: differ / inside < 0.02, shapes };
}

/** Ramer–Douglas–Peucker simplification of a closed ring. */
function simplify(points, tolerance) {
  const keep = new Uint8Array(points.length);
  const stack = [[0, points.length - 1]];
  keep[0] = keep[points.length - 1] = 1;
  while (stack.length) {
    const [s, e] = stack.pop();
    const [x1, y1] = points[s], [x2, y2] = points[e];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    let max = 0, at = -1;
    for (let i = s + 1; i < e; i++) {
      const d = Math.abs((x2 - x1) * (y1 - points[i][1]) - (x1 - points[i][0]) * (y2 - y1)) / len;
      if (d > max) [max, at] = [d, i];
    }
    if (max > tolerance) {
      keep[at] = 1;
      stack.push([s, at], [at, e]);
    }
  }
  return points.filter((_, i) => keep[i]);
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
