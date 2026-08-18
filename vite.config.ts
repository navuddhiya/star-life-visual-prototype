import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
// vitest's defineConfig is a superset of vite's and is what types the `test` key.
import { defineConfig } from "vitest/config";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    /**
     * Installable, and it works with the aeroplane mode on.
     *
     * That is not a nice-to-have here: ADR-0001 puts the whole of Phase 1 in
     * the browser with no server, so there is nothing the app needs a network
     * for after the first load. A service worker is simply telling the browser
     * what was already true.
     *
     * `autoUpdate` because there is no sensible moment to interrupt someone
     * and ask. The catalog is generated at build time, so a content fix should
     * arrive the same way a code fix does.
     */
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/apple-touch-icon.png", "icons/icon.svg"],
      manifest: {
        name: "Star Life",
        short_name: "Star Life",
        description: "Your chart, turned into a few small things to do each day.",
        // Landscape, because the rooms are wider than they are tall and the
        // app already tells anyone holding it upright to turn it sideways.
        orientation: "landscape",
        display: "standalone",
        start_url: "/",
        scope: "/",
        background_color: "#000000",
        theme_color: "#2a2c26",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icons/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // The catalog and the ephemeris push the bundle past the default cap,
        // and both have to be cached or the app is not usable offline.
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    strictPort: false,
    host: true,
  },
  test: {
    // Domain and content modules are pure TypeScript, so no DOM is needed.
    // A UI test can opt into jsdom per-file with a `@vitest-environment` docblock.
    environment: "node",
    root: path.resolve(import.meta.dirname),
    include: ["client/src/**/*.test.ts", "scripts/**/*.test.ts"],
  },
});