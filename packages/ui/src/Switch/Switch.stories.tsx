import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Switch } from "./Switch";

const meta: Meta<typeof Switch> = {
  title: "Inputs/Switch",
  component: Switch,
  tags: ["autodocs"],
  args: { "aria-label": "Borda de Bollinger nesta conta", checked: false, onCheckedChange: () => {} },
};
export default meta;

type Story = StoryObj<typeof Switch>;

function Stateful({ initial = false, disabled = false }: { initial?: boolean; disabled?: boolean }) {
  const [on, setOn] = useState(initial);
  return <Switch aria-label="Borda de Bollinger nesta conta" checked={on} disabled={disabled} onCheckedChange={setOn} />;
}

export const Default: Story = {
  render: () => <Stateful />,
  play: async ({ canvasElement }) => {
    const sw = within(canvasElement).getByRole("switch");
    await expect(sw).toHaveAttribute("aria-checked", "false");
    await userEvent.click(sw);
    await expect(sw).toHaveAttribute("aria-checked", "true");
    await userEvent.click(sw);
    await expect(sw).toHaveAttribute("aria-checked", "false");
  },
};

export const On: Story = { render: () => <Stateful initial /> };
export const Disabled: Story = {
  render: () => <Stateful disabled />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("switch")).toBeDisabled();
  },
};

/** Claro e escuro lado a lado — desligado, ligado e desabilitado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex items-center gap-4">
        <Stateful />
        <Stateful initial />
        <Stateful disabled />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
