import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App, pageFor } from "@/App";
import "@/index.css";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App page={pageFor(location.pathname)} />
  </StrictMode>
);

// Production HTML is prerendered (scripts/prerender.mjs), so hydrate it; the dev server renders fresh.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
