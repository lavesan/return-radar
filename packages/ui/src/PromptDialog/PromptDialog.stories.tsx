import { useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, userEvent } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { PromptDialog } from "./PromptDialog";

const meta: Meta<typeof PromptDialog> = {
  title: "Overlays/PromptDialog",
  component: PromptDialog,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    title: "Marcar como melhor análise histórica real",
    description: "Por que este save point é uma das melhores análises históricas REAIS? (o que sustenta o número, e alguma ressalva)",
    label: "Motivo",
    defaultValue: "PERFIL SEGURO",
    confirmLabel: "Marcar com estrela",
    onConfirm: fn(),
    onCancel: fn(),
  },
};
export default meta;

type Story = StoryObj<typeof PromptDialog>;

export const Default: Story = {
  // O PromptDialog usa o Modal por baixo, que é um portal pra `document.body` — as consultas são no documento
  // inteiro (`screen`), não no canvas do Storybook.
  play: async ({ args }) => {
    await expect(screen.getByRole("dialog", { name: "Marcar como melhor análise histórica real" })).toBeInTheDocument();
    const input = screen.getByTestId("prompt-dialog-input");
    await expect(input).toHaveFocus();
    await expect(input).toHaveValue("PERFIL SEGURO");
    await expect(screen.getByTestId("prompt-dialog-confirm")).toBeEnabled();

    await userEvent.clear(input);
    await expect(screen.getByTestId("prompt-dialog-confirm")).toBeDisabled();
    await userEvent.type(input, "  +4.539%, 0 liquidações  ");
    await userEvent.click(screen.getByTestId("prompt-dialog-confirm"));
    await expect(args.onConfirm).toHaveBeenCalledWith("+4.539%, 0 liquidações");
    await expect(args.onCancel).not.toHaveBeenCalled();

    await userEvent.click(screen.getByTestId("prompt-dialog-cancel"));
    await expect(args.onCancel).toHaveBeenCalledTimes(1);
  },
};

/** Campo de uma linha: Enter confirma. */
export const SingleLine: Story = {
  args: { title: "Renomear save point", description: undefined, label: "Nome", multiline: false, defaultValue: "", placeholder: "Ex.: perfil seguro", confirmLabel: "Renomear" },
  play: async ({ args }) => {
    const input = screen.getByTestId("prompt-dialog-input");
    await expect(input.tagName).toBe("INPUT");
    await userEvent.type(input, "Rodada 6{Enter}");
    await expect(args.onConfirm).toHaveBeenCalledWith("Rodada 6");
  },
};

/** Opcional: pode confirmar vazio. */
export const Optional: Story = {
  args: { required: false, defaultValue: "" },
  play: async () => {
    await expect(screen.getByTestId("prompt-dialog-confirm")).toBeEnabled();
  },
};

export const Loading: Story = {
  args: { loading: true },
  play: async () => {
    await expect(screen.getByTestId("prompt-dialog-confirm")).toBeDisabled();
    await expect(screen.getByTestId("prompt-dialog-cancel")).toBeDisabled();
    await expect(screen.getByTestId("prompt-dialog-input")).toBeDisabled();
  },
};

/** Claro e escuro lado a lado — o diálogo é `position: fixed` e SEMPRE um portal pra `document.body` na aplicação
 * real; só aqui a prop `container` manda o portal pro quadro abaixo. */
function LightAndDarkPromptDialog(args: ComponentProps<typeof PromptDialog>) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setContainer} className="relative h-96 overflow-hidden rounded-md [transform:translateZ(0)]">
      {container && <PromptDialog {...args} container={container} />}
    </div>
  );
}

export const LightAndDark: Story = {
  render: (args) => (
    <ThemeComparison stacked>
      <LightAndDarkPromptDialog {...args} />
    </ThemeComparison>
  ),
  play: async ({ canvasElement }) => expectLightAndDark(canvasElement),
};
