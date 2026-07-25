import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
  test: {
    globals: true,
    include: ["lib/__tests__/**/*.test.ts", "tests/integration/**/*.test.ts", "tests/components/**/*.test.tsx"],
    // Integration and unit tests use Node environment.
    // Component tests use jsdom via @vitest-environment directive in each test file.
    environment: "node",
    setupFiles: ["tests/components/setup.tsx"],
    css: true,
  },
});
