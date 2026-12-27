import type { Meta, StoryObj } from "@storybook/react-vite";
import { Paperclip } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Inputs/Button",
  component: Button,
  tags: ["autodocs"],
  args: { children: "Salvar", onClick: fn() },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost", "danger", "dangerOutline", "link", "subtle", "plain"] },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "inline"] },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Salvar" }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};
export const Secondary: Story = { args: { variant: "secondary", children: "Anexar", icon: <Paperclip size={14} aria-hidden /> } };
export const Ghost: Story = { args: { variant: "ghost", children: "Cancelar" } };
export const Danger: Story = { args: { variant: "danger", children: "Excluir" } };
export const Link: Story = { args: { variant: "link", size: "inline", children: "voltar para a atual" } };
export const Subtle: Story = { args: { variant: "subtle", size: "inline", children: "corrigir" } };
export const Loading: Story = {
  args: { loading: true, children: "Salvando…" },
  play: async ({ canvasElement, args }) => {
    const b = within(canvasElement).getByRole("button", { name: "Salvando…" });
    await expect(b).toBeDisabled();
    await userEvent.click(b);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

/** Claro e escuro lado a lado — todas as variantes, pequeno, carregando e desabilitado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-wrap items-center gap-2">
        <Button>Primário</Button>
        <Button variant="secondary">Secundário</Button>
        <Button variant="ghost">Fantasma</Button>
        <Button variant="danger">Perigo</Button>
        <Button variant="dangerOutline">Remover</Button>
        <Button size="sm">Pequeno</Button>
        <Button size="xs" variant="secondary">Mini</Button>
        <Button variant="link" size="inline">Link</Button>
        <Button variant="subtle" size="inline">Discreto</Button>
        <Button loading>Salvando…</Button>
        <Button disabled>Desabilitado</Button>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
