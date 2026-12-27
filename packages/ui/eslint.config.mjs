import react from "@repo/config/eslint/react";

export default [
  ...react,
  {
    files: ["**/*.stories.tsx", "**/*.test.tsx"],
    rules: {
      "@typescript-eslint/no-non-null-assertion": "off",
      // Storybook `render` functions are legitimately allowed to use hooks.
      "react-hooks/rules-of-hooks": "off",
    },
  },
];
