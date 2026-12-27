import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Select } from "./Select";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const OPTIONS = [
  { value: "", label: "Minha decisão: todas" },
  { value: "ENTROU", label: "Só as que entrei" },
  { value: "NAO_ENTROU", label: "Só as que decidi não entrar" },
  { value: "SEM_DECISAO", label: "Ainda não analisei" },
];

const meta: Meta<typeof Select> = {
  title: "Inputs/Select",
  component: Select,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof Select>;

function Playground({ size }: { size?: "sm" | "md" }) {
  const [value, setValue] = useState("");
  return <Select ariaLabel="Filtrar pela minha decisão" options={OPTIONS} value={value} onChange={setValue} size={size} />;
}

export const Default: Story = {
  render: () => <Playground />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Filtrar pela minha decisão" });
    await expect(select).toHaveTextContent("Minha decisão: todas");
    await userEvent.click(select);
    // A lista abre num portal no <body> — procura na página toda, não só no canvas.
    const list = await within(document.body).findByRole("listbox", { name: "Filtrar pela minha decisão" });
    await userEvent.click(within(list).getByRole("option", { name: "Só as que decidi não entrar" }));
    await expect(select).toHaveTextContent("Só as que decidi não entrar");
    await expect(select).toHaveAttribute("aria-expanded", "false");
  },
};

/** Teclado: seta abre, seta anda, Enter escolhe. */
export const Keyboard: Story = {
  render: () => <Playground size="sm" />,
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole("combobox", { name: "Filtrar pela minha decisão" });
    select.focus();
    await userEvent.keyboard("{ArrowDown}");
    await within(document.body).findByRole("listbox");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(select).toHaveTextContent("Só as que entrei");
  },
};

export const Small: Story = { render: () => <Playground size="sm" /> };

/** Tamanhos md e sm, claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-col gap-2">
        <Select ariaLabel="md" options={OPTIONS} value="" onChange={() => {}} />
        <Select ariaLabel="sm" size="sm" options={OPTIONS} value="ENTROU" onChange={() => {}} />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
