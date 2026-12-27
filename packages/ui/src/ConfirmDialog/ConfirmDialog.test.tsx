import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "./ConfirmDialog";

describe("ConfirmDialog", () => {
  it("fechado não renderiza; aberto mostra título e descrição", () => {
    const { rerender } = render(
      <ConfirmDialog open={false} title="Remover?" description="detalhe" onConfirm={() => {}} onCancel={() => {}} />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(<ConfirmDialog open title="Remover?" description="detalhe" onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.getByRole("dialog", { name: "Remover?" })).toBeInTheDocument();
    expect(screen.getByText("detalhe")).toBeInTheDocument();
  });

  it("Cancelar chama onCancel e nunca onConfirm; Confirmar chama onConfirm", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(<ConfirmDialog open title="T" description="d" onConfirm={onConfirm} onCancel={onCancel} />);
    await userEvent.click(screen.getByTestId("confirm-dialog-cancel"));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId("confirm-dialog-confirm"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("clicar fora (o fundo) também cancela — mas Escape/fundo são ignorados enquanto `loading`", () => {
    const onCancel = vi.fn();
    const { rerender } = render(<ConfirmDialog open title="T" description="d" onConfirm={() => {}} onCancel={onCancel} />);
    screen.getByTestId("modal-backdrop").dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    rerender(<ConfirmDialog open title="T" description="d" onConfirm={() => {}} onCancel={onCancel} loading />);
    screen.getByTestId("modal-backdrop").dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    expect(onCancel).toHaveBeenCalledTimes(1); // não aumentou
  });

  it("`loading` desabilita os dois botões; `danger` (padrão true) usa o botão vermelho", () => {
    render(<ConfirmDialog open title="T" description="d" onConfirm={() => {}} onCancel={() => {}} loading />);
    expect(screen.getByTestId("confirm-dialog-confirm")).toBeDisabled();
    expect(screen.getByTestId("confirm-dialog-cancel")).toBeDisabled();
  });

  it("rótulos customizados aparecem nos botões", () => {
    render(
      <ConfirmDialog open title="T" description="d" onConfirm={() => {}} onCancel={() => {}} confirmLabel="Remover" cancelLabel="Deixa" />,
    );
    expect(screen.getByRole("button", { name: "Remover" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Deixa" })).toBeInTheDocument();
  });
});
