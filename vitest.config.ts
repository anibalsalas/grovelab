import path from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mismo alias que tsconfig (`@/` → `src/`), para probar módulos que lo usan.
    alias: { "@": path.resolve(__dirname, "src") },
  },
  test: {
    exclude: ["**/node_modules/**", "**/e2e/**"],
  },
});
