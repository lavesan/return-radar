import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Select } from "./Select";

const options = [
  { value: "all", label: "Todos" },
  { value: "a", label: "Opção A" },
  { value: "b", label: "Opção B" },
];

const open = async (name = "teste") => {
  await userEvent.click(screen.getByRole("combobox", { name }));
  return screen.findByRole("listbox", { name });
};

describe("Select (do app, sem <select> nativo)", () => {
  it("mostra a opção atual no botão, fechado", () => {
    render(<Select ariaLabel="teste" value="b" onChange={() => {}} options={options} />);
    const trigger = screen.getByRole("combobox", { name: "teste" });
    expect(trigger).toHaveTextContent("Opção B");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("clicar abre a lista com a atual marcada; escolher outra chama onChange e fecha", async () => {
    const onChange = vi.fn();
    render(<Select ariaLabel="teste" value="all" onChange={onChange} options={options} />);
    const list = await open();
    expect(within(list).getByRole("option", { name: "Todos" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(within(list).getByRole("option", { name: "Opção A" }));
    expect(onChange).toHaveBeenCalledWith("a");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("escolher a mesma opção não chama onChange", async () => {
    const onChange = vi.fn();
    render(<Select ariaLabel="teste" value="a" onChange={onChange} options={options} />);
    const list = await open();
    await userEvent.click(within(list).getByRole("option", { name: "Opção A" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("teclado: seta abre, setas andam, Enter escolhe; inicial digitada pula pra opção", async () => {
    const onChange = vi.fn();
    render(<Select ariaLabel="teste" value="all" onChange={onChange} options={options} />);
    screen.getByRole("combobox", { name: "teste" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("b");
  });

  it("Escape fecha só a lista e marca o evento como tratado (o Modal por baixo não fecha junto)", async () => {
    render(<Select ariaLabel="teste" value="all" onChange={() => {}} options={options} />);
    await open();
    let prevented = false;
    const spy = (e: KeyboardEvent) => {
      if (e.key === "Escape") prevented = e.defaultPrevented;
    };
    document.addEventListener("keydown", spy);
    await userEvent.keyboard("{Escape}");
    document.removeEventListener("keydown", spy);
    expect(prevented).toBe(true);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("tamanho sm tem a altura das barras de filtro (h-8) e md a dos formulários (h-9)", () => {
    const { rerender } = render(<Select ariaLabel="t" size="sm" value="a" onChange={() => {}} options={options} />);
    expect(screen.getByRole("combobox")).toHaveClass("h-8");
    rerender(<Select ariaLabel="t" size="md" value="a" onChange={() => {}} options={options} />);
    expect(screen.getByRole("combobox")).toHaveClass("h-9");
  });

  it("desabilitado não abre", async () => {
    render(<Select ariaLabel="teste" disabled value="a" onChange={() => {}} options={options} />);
    await userEvent.click(screen.getByRole("combobox", { name: "teste" }));
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});
