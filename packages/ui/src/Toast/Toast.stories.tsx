import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../Button/Button";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Toast, ToastProvider, useToast } from "./Toast";

const meta: Meta<typeof Toast> = {
  title: "Overlays/Toast",
  component: Toast,
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof Toast>;

function ToastDemo() {
  const { showToast } = useToast();
  return (
    <Button
      onClick={() =>
        showToast({
          message: "Não foi possível gerar o PDF da conta simulada. Tente de novo.",
          tone: "negative",
          durationMs: null, // manual dismiss — determinístico pro teste
        })
      }
    >
      Baixar PDF
    </Button>
  );
}

export const Default: Story = {
  render: () => (
    <ToastProvider>
      <ToastDemo />
    </ToastProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Baixar PDF" }));
    // O aviso vai pro portal em `document.body` (mesmo motivo do Modal/Tooltip) — consulta no
    // documento inteiro, não no canvas do Storybook.
    const toast = await screen.findByRole("alert");
    await expect(toast).toHaveTextContent("Não foi possível gerar o PDF");
    await userEvent.click(screen.getByRole("button", { name: "Dismiss notice" }));
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  },
};

/** Claro e escuro lado a lado — os 4 tons usados no app. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison stacked>
      <div className="flex w-80 flex-col gap-2">
        <Toast tone="positive">PDF baixado com sucesso.</Toast>
        <Toast tone="negative" onDismiss={() => {}}>
          Não foi possível gerar o PDF da conta simulada.
        </Toast>
        <Toast tone="warning">Sem conexão — tentando de novo…</Toast>
        <Toast tone="neutral">Preferências salvas.</Toast>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
