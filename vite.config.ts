import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Two entries, two surfaces:
 * - `index.html` is the public landing page (`/`)
 * - `app.html` is the Telegram Mini App mockup (`/app.html`), unchanged
 *
 * Paths stay relative so the config needs no node typings.
 */
export default defineConfig({
  plugins: [react()],
  server: { port: 5183, host: true },
  build: {
    rollupOptions: {
      input: {
        landing: "index.html",
        app: "app.html",
      },
    },
  },
});
