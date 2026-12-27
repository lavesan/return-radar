import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Input } from "./Input";

describe("Input", () => {
  it("é um campo de texto que aceita digitação e dispara onChange", async () => {
    const onChange = vi.fn();
    render(<Input aria-label="preço" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("preço"), "0.0421");
    expect(onChange).toHaveBeenCalledTimes(6);
    expect(screen.getByLabelText("preço")).toHaveValue("0.0421");
  });

  it("invalid: borda de erro e aria-invalid; sem invalid, nenhum dos dois", () => {
    const { rerender } = render(<Input aria-label="a" invalid />);
    expect(screen.getByLabelText("a")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("a").className).toMatch(/border-negative/);
    rerender(<Input aria-label="a" />);
    expect(screen.getByLabelText("a")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByLabelText("a").className).toMatch(/border-border/);
  });

  it("tamanhos sm e md", () => {
    const { rerender } = render(<Input aria-label="a" size="sm" />);
    expect(screen.getByLabelText("a").className).toMatch(/h-7/);
    rerender(<Input aria-label="a" />);
    expect(screen.getByLabelText("a").className).toMatch(/h-8/);
  });

  it("desabilitado não recebe digitação", async () => {
    const onChange = vi.fn();
    render(<Input aria-label="a" disabled onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("a"), "x");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("repassa ref e className do chamador", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input aria-label="a" ref={ref} className="w-28" />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(screen.getByLabelText("a").className).toMatch(/w-28/);
  });

  it("leading e trailing ficam dentro do campo, com espaço reservado no texto", () => {
    render(
      <Input
        aria-label="E-mail"
        leading={<span data-testid="lead">@</span>}
        trailing={<button type="button">ver</button>}
        size="xl"
      />,
    );
    const input = screen.getByRole("textbox", { name: "E-mail" });
    expect(input).toHaveClass("pl-10", "pr-11", "h-11");
    expect(screen.getByTestId("lead")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ver" })).toBeInTheDocument();
  });
});
