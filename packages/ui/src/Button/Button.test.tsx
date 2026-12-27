import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("é type=button por padrão (não envia formulário) e dispara onClick", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Salvar</Button>);
    const b = screen.getByRole("button", { name: "Salvar" });
    expect(b).toHaveAttribute("type", "button");
    await userEvent.click(b);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("type=submit envia o formulário", async () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Entrar</Button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("loading desabilita, marca aria-busy e não dispara", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Entrando…
      </Button>,
    );
    const b = screen.getByRole("button", { name: "Entrando…" });
    expect(b).toBeDisabled();
    expect(b).toHaveAttribute("aria-busy", "true");
    await userEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("variantes mudam a aparência; ícone aparece antes do texto", () => {
    const { rerender } = render(<Button variant="danger">Excluir</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-negative");
    rerender(
      <Button variant="secondary" icon={<svg data-testid="ico" />}>
        Anexar
      </Button>,
    );
    expect(screen.getByRole("button")).toHaveClass("border");
    expect(screen.getByTestId("ico")).toBeInTheDocument();
  });

  it("link e subtle são texto puro; xs e inline mudam o tamanho", () => {
    const { rerender } = render(<Button variant="link" size="inline">Todas</Button>);
    expect(screen.getByRole("button")).toHaveClass("text-accent");
    expect(screen.getByRole("button")).not.toHaveClass("h-9");
    rerender(<Button variant="subtle" size="xs">corrigir</Button>);
    expect(screen.getByRole("button")).toHaveClass("decoration-dotted", "h-6");
  });

  it("dangerOutline e plain", () => {
    const { rerender } = render(<Button variant="dangerOutline">Remover</Button>);
    expect(screen.getByRole("button")).toHaveClass("text-negative", "border");
    rerender(<Button variant="plain" size="inline">Preço</Button>);
    expect(screen.getByRole("button")).toHaveClass("hover:text-foreground");
  });
});
