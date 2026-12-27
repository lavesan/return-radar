import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { DeadlinePill } from "./DeadlinePill";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof DeadlinePill> = {
  title: "Data/DeadlinePill",
  component: DeadlinePill,
  tags: ["autodocs"],
  args: { daysLeft: 12, windowDays: 30 },
};
export default meta;

type Story = StoryObj<typeof DeadlinePill>;

export const Plenty: Story = {
  play: async ({ canvasElement }) => {
    const pill = within(canvasElement).getByRole("img", { name: "12 dias restantes" });
    await expect(pill).toHaveTextContent("12d");
  },
};

export const LastDay: Story = { args: { daysLeft: 0, windowDays: 7 } };
export const Expired: Story = { args: { daysLeft: -4, windowDays: 7 } };

const ALL = [
  { daysLeft: 29, windowDays: 30 },
  { daysLeft: 9, windowDays: 14 },
  { daysLeft: 2, windowDays: 7 },
  { daysLeft: 0, windowDays: 7 },
  { daysLeft: -4, windowDays: 7 },
  { daysLeft: null, windowDays: null },
];

/** Every urgency tier, both sizes, claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">{ALL.map((p, i) => <DeadlinePill key={i} {...p} />)}</div>
        <div className="flex flex-wrap gap-2">{ALL.map((p, i) => <DeadlinePill key={i} {...p} size="sm" />)}</div>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
