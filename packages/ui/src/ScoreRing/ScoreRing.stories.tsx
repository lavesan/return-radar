import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { ScoreRing } from "./ScoreRing";

const meta: Meta<typeof ScoreRing> = {
  title: "Data/ScoreRing",
  component: ScoreRing,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof ScoreRing>;

export const High: Story = {
  args: { value: 9, size: 40, ariaLabel: "Nota de realismo 9 de 10" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("img", { name: "Nota de realismo 9 de 10" })).toHaveAttribute("data-tone", "positive");
  },
};
export const Low: Story = { args: { value: 3, size: 40 } };

export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex items-center gap-3">
        {[10, 8, 6, 4, 2].map((v) => (
          <ScoreRing key={v} value={v} size={36} />
        ))}
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
