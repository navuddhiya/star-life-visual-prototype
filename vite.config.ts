import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
// vitest's defineConfig is a superset of vite's and is what types the `test` key.
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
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