import type { StorybookConfig } from "@storybook/react-vite";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-themes", "@storybook/addon-vitest"],
  framework: { name: "@storybook/react-vite", options: {} },
  core: { disableTelemetry: true },
  viteFinal: (viteConfig) => {
    viteConfig.plugins = [...(viteConfig.plugins ?? []), tailwindcss()];
    viteConfig.resolve = {
      ...viteConfig.resolve,
      alias: { ...(viteConfig.resolve?.alias as Record<string, string> | undefined), "@repo/shared": path.resolve(import.meta.dirname, "../../shared/src/index.ts") },
    };
    return viteConfig;
  },
};

export default config;
