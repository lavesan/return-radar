import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Input } from "./Input";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof Input> = {
  title: "Inputs/Input",
  component: Input,
  tags: ["autodocs"],
  args: { "aria-label": "Preço de entrada", placeholder: "ex.: 0.0421" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md"] } },
};
export default meta;

type Story = StoryObj<typeof Input>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText("Preço de entrada");
    await userEvent.type(input, "0.0421");
    await expect(input).toHaveValue("0.0421");
  },
};

export const Small: Story = { args: { size: "sm" } };

export const WithIcons: Story = {
  args: {
    size: "xl",
    placeholder: "voce@email.com",
    "aria-label": "E-mail",
    leading: <span>@</span>,
    trailing: <span className="px-2 text-xs text-muted-foreground">ok</span>,
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("textbox", { name: "E-mail" })).toHaveClass(
      "pl-10",
    );
  },
};

export const Invalid: Story = {
  args: { invalid: true, defaultValue: "abc" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("Preço de entrada")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "0.0421" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("Preço de entrada")).toBeDisabled();
  },
};

/** Normal, preenchido, tamanhos, erro e desabilitado, claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex w-56 flex-col gap-2">
        <Input aria-label="normal" placeholder="ex.: 0.0421" />
        <Input aria-label="preenchido" defaultValue="0.0421" />
        <Input aria-label="pequeno" size="sm" placeholder="pequeno" />
        <Input aria-label="grande" size="lg" placeholder="grande" />
        <Input aria-label="erro" invalid defaultValue="abc" />
        <Input aria-label="desabilitado" disabled defaultValue="travado" />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
