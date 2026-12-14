import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./tests/setup.ts"],
    // One in-memory Mongo per worker; files run in parallel, tests inside a file run in order.
    hookTimeout: 60_000,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/server.ts", "src/**/*.d.ts"],
      reporter: ["text", "lcov"],
      // Untested code fails CI. Don't lower these to get a green build; write the missing tests.
      thresholds: { statements: 95, branches: 85, functions: 95, lines: 95 },
    },
  },
});
