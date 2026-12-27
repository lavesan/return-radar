import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { SearchInput } from "./SearchInput";

describe("SearchInput", () => {
  it("digita, repassa props e ref ao <input> e mantém a lupa fora do nome acessível", async () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLInputElement>();
    render(<SearchInput ref={ref} aria-label="Buscar moeda" placeholder="Buscar…" onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Buscar moeda" });
    expect(ref.current).toBe(input);
    await userEvent.type(input, "btc");
    expect(input).toHaveValue("btc");
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it("aceita atributos de combobox e teclado (autocomplete)", async () => {
    const onKeyDown = vi.fn();
    render(<SearchInput aria-label="Filtrar" role="combobox" aria-expanded={false} onKeyDown={onKeyDown} />);
    const input = screen.getByRole("combobox", { name: "Filtrar" });
    await userEvent.type(input, "{ArrowDown}");
    expect(onKeyDown).toHaveBeenCalled();
  });

  it("className vai na caixa e inputClassName no input; size muda o tamanho", () => {
    const { container } = render(<SearchInput aria-label="x" size="lg" className="max-w-xs" inputClassName="uppercase" />);
    expect(container.firstElementChild).toHaveClass("max-w-xs", "py-2.5");
    expect(screen.getByRole("textbox")).toHaveClass("uppercase");
  });
});
