import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ThemeToggle } from "./ThemeToggle";
import { ThemeProvider } from "./useTheme";

const meta: Meta<typeof ThemeToggle> = {
  title: "Theme/ThemeToggle",
  component: ThemeToggle,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <ThemeProvider>
        <Story />
      </ThemeProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof ThemeToggle>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const before = document.documentElement.classList.contains("dark");
    const button = within(canvasElement).getByRole("button", { name: before ? "Light theme" : "Dark theme" });
    await userEvent.click(button);
    await expect(document.documentElement.classList.contains("dark")).toBe(!before);
    await userEvent.click(within(canvasElement).getByRole("button"));
    await expect(document.documentElement.classList.contains("dark")).toBe(before); // devolve o tema pras outras stories
  },
};
