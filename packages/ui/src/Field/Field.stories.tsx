import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Input } from "../Input/Input";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Field } from "./Field";

const meta: Meta<typeof Field> = {
  title: "Inputs/Field",
  component: Field,
  tags: ["autodocs"],
  args: { label: "E-mail", children: <Input type="email" placeholder="voce@exemplo.com" /> },
  argTypes: { variant: { control: "inline-radio", options: ["plain", "caps"] } },
};
export default meta;

type Story = StoryObj<typeof Field>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText("E-mail");
    await userEvent.type(input, "a@b.com");
    await expect(input).toHaveValue("a@b.com");
  },
};
export const Caps: Story = { args: { label: "Margem ($)", variant: "caps", hint: "recomendada 3x", children: <Input type="number" /> } };
export const WithError: Story = {
  args: { error: "Informe um e-mail válido.", children: <Input type="email" invalid defaultValue="abc" /> },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("alert")).toHaveTextContent("Informe um e-mail válido.");
  },
};

/** Claro e escuro lado a lado — normal, em maiúsculas com dica, e com erro. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-col gap-3">
        <Field label="E-mail">
          <Input type="email" placeholder="voce@exemplo.com" />
        </Field>
        <Field label="Margem ($)" variant="caps" hint="recomendada 3x">
          <Input type="number" defaultValue="100" />
        </Field>
        <Field label="Senha" error="Senha incorreta.">
          <Input type="password" invalid defaultValue="xxxx" />
        </Field>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
