import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./Switch";

describe("Switch", () => {
  it("expõe role=switch com aria-checked e pede o valor contrário ao clicar", async () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(<Switch aria-label="Borda" checked={false} onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole("switch", { name: "Borda" });
    expect(sw).toHaveAttribute("aria-checked", "false");
    await userEvent.click(sw);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    rerender(<Switch aria-label="Borda" checked onCheckedChange={onCheckedChange} />);
    expect(sw).toHaveAttribute("aria-checked", "true");
    await userEvent.click(sw);
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it("é controlado: sem o chamador mudar `checked`, não muda sozinho", async () => {
    render(<Switch aria-label="Borda" checked={false} onCheckedChange={() => {}} />);
    await userEvent.click(screen.getByRole("switch"));
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
  });

  it("desabilitado não dispara", async () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Borda" checked={false} disabled onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole("switch"));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("dentro de um <label> o texto dá o nome acessível", () => {
    render(
      <label>
        Borda de Bollinger
        <Switch checked onCheckedChange={() => {}} />
      </label>,
    );
    expect(screen.getByRole("switch", { name: /Borda de Bollinger/ })).toBeInTheDocument();
  });
});
