import { defineConfig } from "tsup";
import type { Options } from "tsup";

const shared: Options = { format: ["esm", "cjs"], dts: true, minify: true, splitting: false };

export default defineConfig([
  { ...shared, entry: ["src/index.ts"], banner: { js: '"use client";' } },
  // No "use client" here, so a server can call analyzePassword() directly.
  { ...shared, entry: { analyze: "src/analyzePassword.ts" } },
]);
