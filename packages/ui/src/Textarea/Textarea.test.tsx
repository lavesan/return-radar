import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Textarea } from "./Textarea";

describe("Textarea", () => {
  it("aceita texto com várias linhas", async () => {
    const onChange = vi.fn();
    render(<Textarea aria-label="justificativa" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("justificativa"), "linha 1{enter}linha 2");
    expect(screen.getByLabelText("justificativa")).toHaveValue("linha 1\nlinha 2");
  });

  it("linhas padrão e customizadas", () => {
    const { rerender } = render(<Textarea aria-label="t" />);
    expect(screen.getByLabelText("t")).toHaveAttribute("rows", "4");
    rerender(<Textarea aria-label="t" rows={6} />);
    expect(screen.getByLabelText("t")).toHaveAttribute("rows", "6");
  });

  it("invalid: borda de erro e aria-invalid", () => {
    render(<Textarea aria-label="t" invalid />);
    expect(screen.getByLabelText("t")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("t").className).toMatch(/border-negative/);
  });

  it("repassa ref, maxLength e placeholder", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea aria-label="t" ref={ref} maxLength={10} placeholder="Ex.: fechou acima" />);
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
    expect(screen.getByLabelText("t")).toHaveAttribute("maxLength", "10");
    expect(screen.getByPlaceholderText("Ex.: fechou acima")).toBeInTheDocument();
  });

  it("resize=none troca o redimensionamento vertical por altura fixa", () => {
    const { rerender } = render(<Textarea aria-label="t" />);
    expect(screen.getByLabelText("t")).toHaveClass("resize-y");
    rerender(<Textarea aria-label="t" resize="none" />);
    expect(screen.getByLabelText("t")).toHaveClass("resize-none");
    expect(screen.getByLabelText("t")).not.toHaveClass("resize-y");
  });
});
