import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    "@storybook/addon-a11y",
    "@chromatic-com/storybook",
    "@storybook/addon-docs",
    "@storybook/addon-onboarding",
    "@storybook/addon-vitest",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  docs: {},
  // Tailwind entra por postcss.config.mjs (como en `build:css`) y no por @tailwindcss/vite
  // (que procesa las hojas sueltas sin su contexto y falla con «unknown utility class gap-4»).
  viteFinal: (config) => ({
    ...config,
    plugins: (config.plugins ?? [])
      .flat()
      .filter((p) => !(p && "name" in p && String(p.name).startsWith("@tailwindcss/vite"))),
  }),
};

export default config;
