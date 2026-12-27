import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Checkbox } from "./Checkbox";

const meta: Meta<typeof Checkbox> = {
  title: "Inputs/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  args: { children: "Ver histórico — instâncias passadas", onChange: fn() },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md"] }, boxSide: { control: "inline-radio", options: ["start", "end"] } },
};
export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const box = within(canvasElement).getByRole("checkbox", { name: /Ver histórico/ });
    await userEvent.click(box);
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(box).toBeChecked();
  },
};

export const Checked: Story = { args: { defaultChecked: true } };
export const Small: Story = { args: { size: "sm" } };
export const BoxAtTheEnd: Story = {
  args: { boxSide: "end", children: "BTC  Bitcoin", defaultChecked: true },
  decorators: [(Story) => <div className="w-72"><Story /></div>],
};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("checkbox"));
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** Claro e escuro lado a lado — desmarcada, marcada, pequena e desabilitada. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-col gap-2">
        <Checkbox>Desmarcada</Checkbox>
        <Checkbox defaultChecked>Marcada</Checkbox>
        <Checkbox size="sm" defaultChecked>Pequena</Checkbox>
        <Checkbox disabled>Desabilitada</Checkbox>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
