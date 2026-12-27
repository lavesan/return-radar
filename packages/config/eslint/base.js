import js from "@eslint/js";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";

import quality from "../eslint-rules/index.cjs";

/** Shared flat ESLint config for every workspace. */
export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/build/**",
      "**/coverage/**",
      "**/storybook-static/**",
      "**/.turbo/**",
      "**/node_modules/**",
      "**/*.config.js",
      "**/*.config.ts",
      "**/generated/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      eqeqeq: ["error", "always", { null: "ignore" }],
    },
  },
  {
    plugins: { quality },
    rules: {
      // Baseline measured 2026-09-29: 36 production files over the 350-line
      // budget. Stays "warn" until that count reaches zero, then promote to
      // "error" — a gate that starts red on existing code trains people to
      // ignore it. Track progress with `pnpm run lint`.
      "quality/max-lines": "warn",
      "quality/no-direct-console": ["error", { logger: "a proper logger (e.g. Nest's Logger)" }],
    },
  },
  {
    // Same file budget for test files, at "warn" — a long test file is lower
    // priority than long production code. Placed after the "error" block
    // above: flat config applies the later matching block last, so this
    // would be silently overridden by "error" if it came first.
    files: [
      "**/*.spec.{ts,tsx}",
      "**/*.test.{ts,tsx}",
      "**/{__tests__,__mocks__,fixtures,mocks}/**/*.{ts,tsx}",
    ],
    plugins: { quality },
    rules: {
      "quality/max-lines": ["warn", { includeTests: true }],
    },
  },
  prettier,
);
