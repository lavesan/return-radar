import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Sparkline } from "./Sparkline";

const meta: Meta<typeof Sparkline> = {
  title: "Data/Sparkline",
  component: Sparkline,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof Sparkline>;

const UP = [5000, 5040, 4980, 5120, 5300, 5260, 5480, 6564];
const DOWN = [5000, 4950, 5010, 4870, 4900, 4893];

export const Rising: Story = {
  args: { values: UP, ariaLabel: "Conta subindo" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("img", { name: "Conta subindo" })).toHaveAttribute("data-tone", "positive");
  },
};
export const Falling: Story = { args: { values: DOWN } };
export const Bars: Story = {
  args: { values: [2, 4, 3, 6, 5, 8, 7, 9, 6, 12], kind: "bars", tone: "accent", width: 110, height: 32, ariaLabel: "Alertas por dia" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("img", { name: "Alertas por dia" })).toHaveAttribute("data-kind", "bars");
  },
};

export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex gap-4">
        <Sparkline values={UP} />
        <Sparkline values={DOWN} />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
