import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// The demo imports the package by its published name, resolved to local source.
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@ambar-bidkar/react-password-strength-meter": fileURLToPath(new URL("../src/index.ts", import.meta.url)) } },
  build: { outDir: "dist", emptyOutDir: true },
});
