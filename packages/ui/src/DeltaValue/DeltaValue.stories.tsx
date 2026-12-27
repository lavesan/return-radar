import type { Meta, StoryObj } from "@storybook/react-vite";
import { DeltaValue } from "./DeltaValue";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof DeltaValue> = {
  title: "Data/DeltaValue",
  component: DeltaValue,
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof DeltaValue>;

export const Positive: Story = { args: { value: 17.28 } };
export const Negative: Story = { args: { value: -15.84 } };
export const Flat: Story = { args: { value: 0 } };
export const Missing: Story = { args: { value: null } };
export const Large: Story = { args: { value: -68.94, size: "lg" } };

export const Column: Story = {
  render: () => (
    <div className="flex flex-col gap-1">
      {[10.79, 17.28, -15.84, -16.07, -38.99, -68.94].map((v) => (
        <DeltaValue key={v} value={v} />
      ))}
    </div>
  ),
};

/** Positivo, negativo, zero, ausente e grande, claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-col gap-1">
        <DeltaValue value={17.28} />
        <DeltaValue value={-15.84} />
        <DeltaValue value={0} />
        <DeltaValue value={null} />
        <DeltaValue value={-68.94} size="lg" />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
