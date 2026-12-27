import react from "@repo/config/eslint/react";

export default [
  ...react,
  { ignores: [".next/**", "next-env.d.ts"] },
  {
    files: ["**/*.test.{ts,tsx}", "src/test/**/*.{ts,tsx}"],
    rules: { "@typescript-eslint/no-non-null-assertion": "off" },
  },
];
