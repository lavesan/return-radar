import type { Meta, StoryObj } from "@storybook/react-vite";
import { MessageCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Drawer } from "./Drawer";

const meta: Meta<typeof Drawer> = {
  title: "Overlays/Drawer",
  component: Drawer,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj<typeof Drawer>;

function Playground({
  side,
  startOpen = false,
}: {
  side: "right" | "bottom";
  startOpen?: boolean;
}) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div className="relative h-96 overflow-hidden [transform:translateZ(0)]">
      <Drawer
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        side={side}
        launcherTooltip={
          <span className="flex flex-col gap-1">
            <span className="font-semibold">Assistente — pergunte qualquer coisa</span>
            <span>Pergunte o que quiser sobre a tela.</span>
          </span>
        }
        launcherLabel="Assistente"
        launcherTitle="Abrir assistente"
        launcherIcon={
          side === "right" ? (
            <Sparkles size={15} aria-hidden />
          ) : (
            <MessageCircle size={15} aria-hidden />
          )
        }
      >
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <p className="text-sm font-semibold text-foreground">Assistente</p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-xs text-muted-foreground"
          >
            Fechar
          </button>
        </div>
        <p className="p-3 text-xs text-muted-foreground">
          Pergunte sobre operações ou padrões gráficos.
        </p>
      </Drawer>
    </div>
  );
}

export const RightSide: Story = {
  render: () => <Playground side="right" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Assistente" }));
    await expect(
      canvas.getByText("Pergunte sobre operações ou padrões gráficos.").closest("div.fixed"),
    ).toHaveClass("translate-x-0");
  },
};
/** Redesign 22/10/2026: aberta, a aba "› Assistente" encosta no painel e fecha por ela. */
export const RightSideClosesFromTab: Story = {
  render: () => <Playground side="right" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Assistente" }));
    await expect(canvas.getByRole("button", { name: "Assistente" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Assistente" }));
    await expect(
      canvas.getByText("Pergunte sobre operações ou padrões gráficos.").closest("div.fixed"),
    ).toHaveClass("translate-x-full");
  },
};
export const BottomSheet: Story = {
  render: () => <Playground side="bottom" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Assistente" }));
    await expect(
      canvas.getByText("Pergunte sobre operações ou padrões gráficos.").closest("div.fixed"),
    ).toHaveClass("translate-y-0");
  },
};

/** Claro e escuro lado a lado — o painel aberto (o `transform` do quadro prende o `fixed` dentro dele). */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <Playground side="right" startOpen />
    </ThemeComparison>
  ),
  parameters: { layout: "padded" },
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
