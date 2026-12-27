import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Modal } from "./Modal";

describe("Modal", () => {
  it("placement=right: painel lateral de altura toda, colado à direita, e continua fechando por fundo/Escape", async () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="DOT · 2 estruturas" placement="right" size="xl">
        corpo
      </Modal>,
    );
    const backdrop = screen.getByTestId("modal-backdrop");
    expect(backdrop).toHaveAttribute("data-placement", "right");
    expect(backdrop).toHaveClass("justify-end");
    expect(screen.getByRole("dialog", { name: "DOT · 2 estruturas" })).toHaveClass(
      "h-full",
      "max-w-5xl",
    );
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("placement=sheet: folha do rodapé no celular e painel lateral a partir de sm; fecha pelo fundo", async () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Novo alerta" placement="sheet">
        corpo
      </Modal>,
    );
    const backdrop = screen.getByTestId("modal-backdrop");
    expect(backdrop).toHaveAttribute("data-placement", "sheet");
    expect(backdrop).toHaveClass("items-end", "sm:justify-end");
    expect(screen.getByRole("dialog", { name: "Novo alerta" })).toHaveClass("max-h-[88vh]", "rounded-t-[var(--radius-card)]", "sm:h-full");
    fireEvent.mouseDown(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("fechado não renderiza; aberto tem role=dialog com o título como nome", () => {
    const { rerender } = render(
      <Modal open={false} onClose={() => {}} title="Registrar">
        x
      </Modal>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(
      <Modal open onClose={() => {}} title="Registrar" subtitle="detalhe">
        corpo
      </Modal>,
    );
    expect(screen.getByRole("dialog", { name: "Registrar" })).toBeInTheDocument();
    expect(screen.getByText("detalhe")).toBeInTheDocument();
    expect(screen.getByText("corpo")).toBeInTheDocument();
  });

  it("fecha pelo X, por clique no fundo e por Escape — mas não por clique no painel", async () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="T">
        corpo
      </Modal>,
    );
    await userEvent.click(screen.getByText("corpo"));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(screen.getByTestId("modal-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("Escape já tratado por outro componente (defaultPrevented) não fecha o modal", () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="T">
        corpo
      </Modal>,
    );
    const ev = new KeyboardEvent("keydown", { key: "Escape", cancelable: true });
    ev.preventDefault();
    document.dispatchEvent(ev);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("dismissible=false ignora fundo e Escape", () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="T" dismissible={false}>
        corpo
      </Modal>,
    );
    fireEvent.mouseDown(screen.getByTestId("modal-backdrop"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("mostra o ícone e as ações extras do cabeçalho", () => {
    render(
      <Modal
        open
        onClose={() => {}}
        title="T"
        icon={<svg data-testid="ico" />}
        headerActions={<button type="button">Ajuda</button>}
      >
        corpo
      </Modal>,
    );
    expect(screen.getByTestId("ico")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ajuda" })).toBeInTheDocument();
  });

  // Bug real (25/09/2026): os botões de ação rolavam junto com o conteúdo e sumiam de vista.
  it("sem `footer`, não sobra nenhuma faixa extra no fim do painel", () => {
    render(
      <Modal open onClose={() => {}} title="T">
        corpo
      </Modal>,
    );
    expect(screen.getByRole("dialog").querySelector('[class*="border-t"]')).not.toBeInTheDocument();
  });

  it("com `footer`, o rodapé fica FORA do bloco que rola (nunca sob o mesmo `overflow-y-auto` do corpo)", () => {
    render(
      <Modal open onClose={() => {}} title="T" footer={<button type="button">Salvar</button>}>
        corpo
      </Modal>,
    );
    const footerButton = screen.getByRole("button", { name: "Salvar" });
    const scrollBody = screen.getByText("corpo").closest(".overflow-y-auto");
    expect(scrollBody).not.toBeNull();
    expect(scrollBody?.contains(footerButton)).toBe(false);
  });
});
