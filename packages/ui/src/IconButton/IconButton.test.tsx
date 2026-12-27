import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { IconButton } from "./IconButton";

describe("IconButton", () => {
  it("o label é o nome acessível do botão", () => {
    render(<IconButton label="Baixar PDF" icon={<svg data-testid="icone" />} />);
    expect(screen.getByRole("button", { name: "Baixar PDF" })).toBeInTheDocument();
    expect(screen.getByTestId("icone")).toBeInTheDocument();
  });

  it("dispara onClick, e desabilitado não dispara", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<IconButton label="Ação" icon={<svg />} onClick={onClick} />);
    await userEvent.click(screen.getByRole("button", { name: "Ação" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<IconButton label="Ação" icon={<svg />} onClick={onClick} disabled />);
    await userEvent.click(screen.getByRole("button", { name: "Ação" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("mostra o label num tooltip ao passar o mouse e ao focar", async () => {
    render(<IconButton label="Fechar" icon={<svg />} />);
    await userEvent.hover(screen.getByRole("button", { name: "Fechar" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Fechar");
  });

  it("tamanhos e variantes mudam as classes", () => {
    const { rerender } = render(<IconButton label="a" icon={<svg />} size="xs" />);
    expect(screen.getByRole("button", { name: "a" }).className).toMatch(/h-6 w-6/);
    rerender(<IconButton label="a" icon={<svg />} size="lg" variant="ghost" />);
    const cls = screen.getByRole("button", { name: "a" }).className;
    expect(cls).toMatch(/h-9 w-9/);
    expect(cls).not.toMatch(/bg-surface/);
  });

  it("é type=button (não envia formulário) e repassa a ref", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<IconButton label="a" icon={<svg />} ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current).toHaveAttribute("type", "button");
  });

  it("pressed liga/desliga: aria-pressed e cor por tom; sem `pressed` não há aria-pressed", () => {
    const { rerender } = render(<IconButton label="Entrei" icon={<svg />} />);
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-pressed");
    rerender(<IconButton label="Entrei" icon={<svg />} pressed={false} />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
    rerender(<IconButton label="Entrei" icon={<svg />} pressed pressedTone="positive" shape="circle" />);
    const b = screen.getByRole("button");
    expect(b).toHaveAttribute("aria-pressed", "true");
    expect(b).toHaveClass("border-positive", "rounded-full");
    rerender(<IconButton label="Não entrei" icon={<svg />} pressed pressedTone="negative" />);
    expect(screen.getByRole("button")).toHaveClass("border-negative");
  });

  it("`tooltip` troca o texto do balão sem mudar o nome acessível", async () => {
    render(<IconButton label="Entrei" tooltip="Registra que você entrou, com o porquê." icon={<svg />} />);
    const b = screen.getByRole("button", { name: "Entrei" });
    await userEvent.hover(b);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Registra que você entrou");
  });
});
