// Renders the page to static HTML at build time, so the first paint needs no JavaScript
// (better LCP, SEO, and link previews). The client bundle then hydrates it.
import { readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const htmlPath = path.join(root, "dist/index.html");
const { render } = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);

let template = await readFile(htmlPath, "utf8");
// Inline the stylesheet (about 10 KB gzipped): one less render-blocking request before first paint.
template = await inlineStylesheets(template);
// Smart App Banner only makes sense once the app has an App Store ID.
template = template.replace(/\s*<meta name="apple-itunes-app" content="app-id=(%VITE_APP_STORE_ID%)?"\s*\/?>/, "");

await writeFile(htmlPath, template.replace("<!--app-html-->", render("home")));
console.log("Prerendered dist/index.html");

// /privacy (Vercel's cleanUrls serves privacy.html there): same shell, its own title, description and URLs.
const privacy = {
  title: "Privacy policy: Striding",
  description: "How Striding handles your data: no account, no ads or tracking, and your walks stay on your devices and in your own iCloud.",
};
let privacyHtml = template
  .replace(/<title>[^<]*<\/title>/, `<title>${privacy.title}</title>`)
  .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, `$1${privacy.description}"`)
  .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${privacy.title}"`)
  .replace(/(<meta\s+property="og:description"\s+content=")[^"]*"/, `$1${privacy.description}"`)
  .replace(/(<link rel="canonical" href="[^"]*?)\/"/, '$1/privacy"')
  .replace(/(<meta property="og:url" content="[^"]*?)\/"/, '$1/privacy"')
  .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, "")
  .replace("<!--app-html-->", render("privacy"));
await writeFile(path.join(root, "dist/privacy.html"), privacyHtml);
console.log("Prerendered dist/privacy.html");

await rm(path.join(root, "dist-ssr"), { recursive: true, force: true });

async function inlineStylesheets(source) {
  const links = [...source.matchAll(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g)];
  for (const [tag, href] of links) {
    const css = await readFile(path.join(root, "dist", href), "utf8");
    source = source.replace(tag, () => `<style>${css}</style>`);
    await rm(path.join(root, "dist", href));
  }
  return source;
}
