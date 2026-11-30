import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  build: {
    // Safari 15+, Chrome/Edge/Firefox from the last few years.
    target: ["es2020", "safari15", "chrome100", "firefox100", "edge100"],
    cssTarget: ["safari15", "chrome100", "firefox100", "edge100"],
  },
});
