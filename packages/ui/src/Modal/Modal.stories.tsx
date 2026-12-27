import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { Button } from "../Button/Button";
import { Field } from "../Field/Field";
import { Input } from "../Input/Input";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Modal } from "./Modal";

const meta: Meta<typeof Modal> = {
  title: "Overlays/Modal",
  component: Modal,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    title: "Registrar entrada",
    subtitle: "Conte o que você fez neste padrão.",
    onClose: fn(),
  },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg", "xl"] } },
};
export default meta;

type Story = StoryObj<typeof Modal>;

const body = (
  <Field label="Preço de entrada">
    <Input type="number" placeholder="ex.: 0.0421" />
  </Field>
);

const footer = (
  <div className="flex w-full justify-end gap-2">
    <Button variant="ghost">Cancelar</Button>
    <Button>Salvar</Button>
  </div>
);

export const Default: Story = {
  args: { children: body, footer },
  play: async ({ args }) => {
    // O Modal é um portal pra `document.body` (25/09/2026) — escapa do canvas do Storybook de
    // propósito (mesmo motivo do Tooltip: nunca ficar preso num ancestral com backdrop-filter/
    // filter/transform), então as consultas são no documento inteiro (`screen`), não no canvas.
    await expect(screen.getByRole("dialog", { name: "Registrar entrada" })).toBeInTheDocument();
    await userEvent.click(screen.getByText("Preço de entrada"));
    await expect(args.onClose).not.toHaveBeenCalled(); // clicar no painel não fecha
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

export const Small: Story = { args: { size: "sm", children: body, footer } };

/** Painel lateral (redesign 22/10/2026 — estruturas agrupadas em /padroes): desliza da direita, altura toda. */
export const RightSheet: Story = {
  args: {
    placement: "right",
    size: "xl",
    title: "DOT · Direções conflitantes",
    subtitle: "2 estruturas ativas ao mesmo tempo",
    children: body,
    footer,
  },
  play: async ({ args }) => {
    const dialog = screen.getByRole("dialog", { name: "DOT · Direções conflitantes" });
    await expect(dialog).toHaveClass("h-full");
    await expect(screen.getByTestId("modal-backdrop")).toHaveAttribute("data-placement", "right");
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};
/** Folha de baixo no celular / painel lateral a partir de `sm` (17/11/2026 — "Novo alerta" em /alertas). */
export const BottomSheetOnMobile: Story = {
  args: {
    placement: "sheet",
    size: "md",
    title: "Novo alerta",
    subtitle: "A direção sai do preço atual",
    children: body,
    footer,
  },
  play: async ({ args }) => {
    const dialog = screen.getByRole("dialog", { name: "Novo alerta" });
    await expect(dialog).toHaveClass("rounded-t-[var(--radius-card)]", "sm:h-full");
    await expect(screen.getByTestId("modal-backdrop")).toHaveAttribute("data-placement", "sheet");
    await userEvent.keyboard("{Escape}");
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};
export const Large: Story = { args: { size: "lg", children: body, footer } };

/**
 * Rodapé fixo (Valdery, 25/09/2026: "o footer do modal também deveria ficar fixo embaixo,
 * independente do scroll vertical [...] sempre importante ver os botões de ação"). Conteúdo bem
 * mais alto que a tela — o cabeçalho e o rodapé nunca saem de vista, só o meio rola.
 */
export const WithStickyFooter: Story = {
  args: {
    children: (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 20 }, (_, i) => (
          <p
            key={i}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            Linha de conteúdo {i + 1} — role pra baixo e confira que o rodapé não some.
          </p>
        ))}
      </div>
    ),
    footer,
  },
  play: async () => {
    const dialog = screen.getByRole("dialog", { name: "Registrar entrada" });
    const salvar = screen.getByRole("button", { name: "Salvar" });
    // O painel aparece com um fade curto (redesign 22/10/2026) — espera a animação de abrir terminar.
    await waitFor(() => expect(salvar).toBeVisible());
    const scrollBody = screen
      .getByText(/Linha de conteúdo 1 —/)
      .closest(".overflow-y-auto") as HTMLElement;
    scrollBody.scrollTop = scrollBody.scrollHeight;
    await expect(salvar).toBeVisible(); // continua visível depois de rolar até o fim
    await expect(dialog.querySelector(".overflow-y-auto")?.contains(salvar)).toBe(false); // fora do bloco que rola
  },
};

/**
 * Claro e escuro lado a lado. O modal é `position: fixed` e SEMPRE um portal pra `document.body` na
 * aplicação real (25/09/2026) — só aqui, pra preview, a prop `container` manda o portal pro quadro
 * abaixo em vez do body (senão os dois modais cobririam a tela toda e um esconderia o outro).
 */
function LightAndDarkModal() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div
      ref={setContainer}
      className="relative h-80 overflow-hidden rounded-md [transform:translateZ(0)]"
    >
      {container && (
        <Modal
          open
          onClose={() => {}}
          title="Registrar entrada"
          subtitle="Conte o que você fez neste padrão."
          container={container}
          footer={footer}
        >
          {body}
        </Modal>
      )}
    </div>
  );
}

export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison stacked>
      <LightAndDarkModal />
    </ThemeComparison>
  ),
  parameters: { layout: "padded" },
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
