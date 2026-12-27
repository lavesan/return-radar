import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { SearchInput } from "./SearchInput";

const meta: Meta<typeof SearchInput> = {
  title: "Inputs/SearchInput",
  component: SearchInput,
  tags: ["autodocs"],
  args: { "aria-label": "Buscar criptomoeda", placeholder: "Buscar criptomoeda por ticker (ex.: PEPE)", className: "w-80" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
};
export default meta;

type Story = StoryObj<typeof SearchInput>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox", { name: "Buscar criptomoeda" });
    await userEvent.type(input, "PEPE");
    await expect(input).toHaveValue("PEPE");
  },
};
export const Small: Story = { args: { size: "sm", placeholder: "Buscar moeda…", className: "w-40" } };
export const Large: Story = { args: { size: "lg", placeholder: "Buscar ativo…" } };
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("textbox")).toBeDisabled();
  },
};

/** Claro e escuro lado a lado — vazio, preenchido e desabilitado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-col gap-3">
        <SearchInput aria-label="vazio" placeholder="Buscar moeda…" />
        <SearchInput aria-label="preenchido" defaultValue="PEPE" />
        <SearchInput aria-label="desabilitado" placeholder="Indisponível" disabled />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
