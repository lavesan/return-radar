import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

/**
 * Duas camadas de teste pra cada componente de `packages/ui`:
 *  - `unit`      — `*.test.{ts,tsx}` (React Testing Library em jsdom): rápido, sem navegador. `pnpm --filter @repo/ui test:unit`.
 *  - `storybook` — CADA story vira um teste, renderizada num Chromium de verdade; a `play` function é o teste de interação. `pnpm --filter @repo/ui test:stories`.
 * `pnpm --filter @repo/ui test` roda as duas.
 */
const sharedSrc = path.resolve(import.meta.dirname, "../shared/src/index.ts");

export default defineConfig({
  resolve: { alias: { "@repo/shared": sharedSrc } },
  test: {
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.stories.tsx", "src/**/*.test.{ts,tsx}", "src/index.ts", "src/test/**", "src/**/index.ts"],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
    projects: [
      {
        extends: true,
        plugins: [react()],
        test: {
          name: "unit",
          environment: "jsdom",
          environmentOptions: { jsdom: { url: "http://localhost/" } },
          globals: true,
          setupFiles: ["./src/test/setup.ts"],
          include: ["src/**/*.test.{ts,tsx}"],
        },
      },
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(import.meta.dirname, ".storybook") })],
        test: {
          name: "storybook",
          browser: { enabled: true, headless: true, provider: playwright({}), instances: [{ browser: "chromium" }] },
        },
      },
    ],
  },
});
