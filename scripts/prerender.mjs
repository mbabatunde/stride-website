// Renders the page to static HTML at build time, so the first paint needs no JavaScript
// (better LCP, SEO, and link previews). The client bundle then hydrates it.
import { readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const htmlPath = path.join(root, "dist/index.html");
const { render } = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);

let html = await readFile(htmlPath, "utf8");
html = html.replace("<!--app-html-->", render());
// Smart App Banner only makes sense once the app has an App Store ID.
html = html.replace(/\s*<meta name="apple-itunes-app" content="app-id=(%VITE_APP_STORE_ID%)?"\s*\/?>/, "");
await writeFile(htmlPath, html);
await rm(path.join(root, "dist-ssr"), { recursive: true, force: true });
console.log("Prerendered dist/index.html");
