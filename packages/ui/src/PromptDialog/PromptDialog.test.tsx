import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PromptDialog } from "./PromptDialog";

const base = { title: "Motivo da estrela", label: "Motivo", onConfirm: () => {}, onCancel: () => {} };

describe("PromptDialog", () => {
  it("fechado não renderiza; aberto mostra título, descrição e o campo com o rótulo", () => {
    const { rerender } = render(<PromptDialog {...base} open={false} description="por quê?" />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(<PromptDialog {...base} open description="por quê?" />);
    expect(screen.getByRole("dialog", { name: "Motivo da estrela" })).toBeInTheDocument();
    expect(screen.getByText("por quê?")).toBeInTheDocument();
    expect(screen.getByLabelText("Motivo")).toBeInTheDocument();
    expect(screen.getByTestId("prompt-dialog")).toBeInTheDocument();
  });

  it("abre com o `defaultValue`, foco no campo e cursor no fim; confirmar manda o texto sem espaços nas pontas", async () => {
    const onConfirm = vi.fn();
    render(<PromptDialog {...base} open defaultValue="PERFIL SEGURO" onConfirm={onConfirm} />);
    const input = screen.getByTestId("prompt-dialog-input") as HTMLTextAreaElement;
    expect(input).toHaveFocus();
    expect(input).toHaveValue("PERFIL SEGURO");
    expect(input.selectionStart).toBe("PERFIL SEGURO".length);
    await userEvent.type(input, " — 0 liquidações  ");
    await userEvent.click(screen.getByTestId("prompt-dialog-confirm"));
    expect(onConfirm).toHaveBeenCalledWith("PERFIL SEGURO — 0 liquidações");
  });

  it("`required` (padrão): confirmar fica desabilitado com o texto vazio ou só espaços", async () => {
    const onConfirm = vi.fn();
    render(<PromptDialog {...base} open onConfirm={onConfirm} />);
    const confirm = screen.getByTestId("prompt-dialog-confirm");
    expect(confirm).toBeDisabled();
    await userEvent.type(screen.getByTestId("prompt-dialog-input"), "   ");
    expect(confirm).toBeDisabled();
    await userEvent.type(screen.getByTestId("prompt-dialog-input"), "ok");
    expect(confirm).toBeEnabled();
  });

  it("`required={false}` deixa confirmar vazio (manda string vazia)", async () => {
    const onConfirm = vi.fn();
    render(<PromptDialog {...base} open required={false} onConfirm={onConfirm} />);
    await userEvent.click(screen.getByTestId("prompt-dialog-confirm"));
    expect(onConfirm).toHaveBeenCalledWith("");
  });

  it("multiline (padrão): Enter só quebra linha; Ctrl+Enter e Cmd+Enter confirmam", async () => {
    const onConfirm = vi.fn();
    render(<PromptDialog {...base} open defaultValue="a" onConfirm={onConfirm} />);
    const input = screen.getByTestId("prompt-dialog-input");
    expect(input.tagName).toBe("TEXTAREA");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "Enter", ctrlKey: true });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(input, { key: "Enter", metaKey: true });
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });

  it("`multiline={false}` usa o Input de uma linha e Enter confirma (vazio não)", async () => {
    const onConfirm = vi.fn();
    render(<PromptDialog {...base} open multiline={false} onConfirm={onConfirm} />);
    const input = screen.getByTestId("prompt-dialog-input");
    expect(input.tagName).toBe("INPUT");
    await userEvent.type(input, "{Enter}");
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.type(input, "nome{Enter}");
    expect(onConfirm).toHaveBeenCalledWith("nome");
  });

  it("Cancelar, o fundo e Escape chamam onCancel e nunca onConfirm", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(<PromptDialog {...base} open defaultValue="x" onConfirm={onConfirm} onCancel={onCancel} />);
    await userEvent.click(screen.getByTestId("prompt-dialog-cancel"));
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.mouseDown(screen.getByTestId("modal-backdrop"));
    expect(onCancel).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(3);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("`loading` desabilita campo e botões e trava fundo/Escape", () => {
    const onCancel = vi.fn();
    render(<PromptDialog {...base} open defaultValue="x" loading onCancel={onCancel} />);
    expect(screen.getByTestId("prompt-dialog-confirm")).toBeDisabled();
    expect(screen.getByTestId("prompt-dialog-cancel")).toBeDisabled();
    expect(screen.getByTestId("prompt-dialog-input")).toBeDisabled();
    fireEvent.mouseDown(screen.getByTestId("modal-backdrop"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("fechar e reabrir volta ao `defaultValue` (não guarda o que foi digitado)", async () => {
    const { rerender } = render(<PromptDialog {...base} open defaultValue="base" />);
    await userEvent.type(screen.getByTestId("prompt-dialog-input"), " extra");
    rerender(<PromptDialog {...base} open={false} defaultValue="base" />);
    rerender(<PromptDialog {...base} open defaultValue="base" />);
    expect(screen.getByTestId("prompt-dialog-input")).toHaveValue("base");
  });

  it("rótulos customizados aparecem nos botões", () => {
    render(<PromptDialog {...base} open confirmLabel="Marcar com estrela" cancelLabel="Deixa" />);
    expect(screen.getByRole("button", { name: "Marcar com estrela" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Deixa" })).toBeInTheDocument();
  });
});
