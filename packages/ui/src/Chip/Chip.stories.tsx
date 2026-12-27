import type { Meta, StoryObj } from "@storybook/react-vite";
import { Star } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Chip } from "./Chip";

const meta: Meta<typeof Chip> = {
  title: "Inputs/Chip",
  component: Chip,
  tags: ["autodocs"],
  args: { children: "30 dias" },
  argTypes: {
    tone: { control: "inline-radio", options: ["accent", "warning"] },
    size: { control: "inline-radio", options: ["xs", "sm", "md"] },
    shape: { control: "inline-radio", options: ["pill", "rounded"] },
  },
};
export default meta;

type Story = StoryObj<typeof Chip>;

function Toggle(props: { tone?: "accent" | "warning"; shape?: "pill" | "rounded"; size?: "xs" | "sm" | "md"; initial?: boolean; label?: string }) {
  const [on, setOn] = useState(props.initial ?? false);
  return (
    <Chip selected={on} tone={props.tone} shape={props.shape} size={props.size} onClick={() => setOn((v) => !v)}>
      {props.label ?? "Entrada disponível agora"}
    </Chip>
  );
}

export const Default: Story = {
  render: () => <Toggle />,
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement).getByRole("button", { name: "Entrada disponível agora" });
    await expect(chip).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-pressed", "false");
  },
};
export const Selected: Story = { render: () => <Toggle initial /> };
export const Warning: Story = {
  render: () => (
    <Chip selected tone="warning" icon={<Star size={12} className="fill-warning" aria-hidden />}>
      Retorno/risco ★
    </Chip>
  ),
};
export const AsTabs: Story = {
  render: () => (
    <div role="tablist" aria-label="Qual conta" className="flex gap-1.5">
      <Chip role="tab" selected shape="rounded" size="md">Conta A</Chip>
      <Chip role="tab" shape="rounded" size="md">Só LONG</Chip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("tab", { name: "Conta A" })).toHaveAttribute("aria-selected", "true");
  },
};

/** Claro e escuro lado a lado — desmarcado, marcado, atenção, tamanhos e formatos. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-wrap gap-2">
        <Toggle label="Desmarcado" />
        <Toggle label="Marcado" initial />
        <Toggle label="Atenção" initial tone="warning" />
        <Toggle label="Pequeno" size="xs" initial />
        <Toggle label="Cantos suaves" shape="rounded" size="md" initial />
        <Chip disabled>Desabilitado</Chip>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
