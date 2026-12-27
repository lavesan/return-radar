import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./Checkbox";

function Controlled({ onChange }: { onChange?: (v: boolean) => void }) {
  const [on, setOn] = useState(false);
  return (
    <Checkbox
      checked={on}
      onChange={(e) => {
        setOn(e.target.checked);
        onChange?.(e.target.checked);
      }}
    >
      Ver histórico
    </Checkbox>
  );
}

describe("Checkbox", () => {
  it("o texto é o nome acessível e clicar nele marca/desmarca", async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    const box = screen.getByRole("checkbox", { name: "Ver histórico" });
    expect(box).not.toBeChecked();
    await userEvent.click(screen.getByText("Ver histórico"));
    expect(box).toBeChecked();
    expect(onChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(box);
    expect(box).not.toBeChecked();
  });

  it("funciona sem estado externo (defaultChecked)", async () => {
    render(<Checkbox defaultChecked>Marcada</Checkbox>);
    const box = screen.getByRole("checkbox", { name: "Marcada" });
    expect(box).toBeChecked();
    await userEvent.click(box);
    expect(box).not.toBeChecked();
  });

  it("desabilitada não muda", async () => {
    const onChange = vi.fn();
    render(
      <Checkbox disabled onChange={onChange}>
        Travada
      </Checkbox>,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Travada" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("boxSide=end põe a caixa depois do texto (order) e ocupa a linha", () => {
    render(
      <Checkbox boxSide="end" defaultChecked>
        BTC Bitcoin
      </Checkbox>,
    );
    const label = screen.getByText("BTC Bitcoin").closest("label")!;
    expect(label).toHaveClass("justify-between");
    expect(label.querySelector("input")!.parentElement).toHaveClass("order-last");
  });

  it("fullWidth ocupa a linha inteira sem precisar de boxSide", () => {
    render(<Checkbox fullWidth>Linha</Checkbox>);
    expect(screen.getByText("Linha").closest("label")).toHaveClass("w-full");
    expect(screen.getByText("Linha").closest("label")).not.toHaveClass("w-fit");
  });
});
