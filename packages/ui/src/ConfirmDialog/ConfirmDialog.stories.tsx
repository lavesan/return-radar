import { useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, userEvent } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { ConfirmDialog } from "./ConfirmDialog";

const meta: Meta<typeof ConfirmDialog> = {
  title: "Overlays/ConfirmDialog",
  component: ConfirmDialog,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    title: "Remover BTC da listagem?",
    description: "Ela para de ser escaneada e some das telas, mas nada do que já foi salvo é apagado. Dá pra readicionar depois.",
    confirmLabel: "Remover",
    onConfirm: fn(),
    onCancel: fn(),
  },
};
export default meta;

type Story = StoryObj<typeof ConfirmDialog>;

export const Default: Story = {
  // O ConfirmDialog usa o Modal por baixo, que é um portal pra `document.body` (25/09/2026) — as
  // consultas são no documento inteiro (`screen`), não no canvas do Storybook.
  play: async ({ args }) => {
    await expect(screen.getByRole("dialog", { name: "Remover BTC da listagem?" })).toBeInTheDocument();
    await userEvent.click(screen.getByTestId("confirm-dialog-cancel"));
    await expect(args.onCancel).toHaveBeenCalledTimes(1);
    await expect(args.onConfirm).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId("confirm-dialog-confirm"));
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
  },
};

export const Neutral: Story = {
  args: {
    title: "Restaurar este resultado?",
    description: "Isto troca só o resultado mostrado (não muda nenhum robô ao vivo). O resultado atual continua salvo aqui.",
    confirmLabel: "Restaurar",
    danger: false,
  },
};

export const Loading: Story = {
  args: { loading: true },
  play: async () => {
    await expect(screen.getByTestId("confirm-dialog-confirm")).toBeDisabled();
    await expect(screen.getByTestId("confirm-dialog-cancel")).toBeDisabled();
  },
};

/** Claro e escuro lado a lado — o diálogo é `position: fixed` e SEMPRE um portal pra `document.body`
 * na aplicação real (25/09/2026); só aqui a prop `container` manda o portal pro quadro abaixo. */
function LightAndDarkConfirmDialog(args: ComponentProps<typeof ConfirmDialog>) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setContainer} className="relative h-72 overflow-hidden rounded-md [transform:translateZ(0)]">
      {container && <ConfirmDialog {...args} container={container} />}
    </div>
  );
}

export const LightAndDark: Story = {
  render: (args) => (
    <ThemeComparison stacked>
      <LightAndDarkConfirmDialog {...args} />
    </ThemeComparison>
  ),
  play: async ({ canvasElement }) => expectLightAndDark(canvasElement),
};
