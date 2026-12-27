import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ListButton } from "./ListButton";

describe("ListButton", () => {
  it("é um botão de linha inteira, type=button, que dispara onClick", async () => {
    const onClick = vi.fn();
    render(<ListButton onClick={onClick}>BTC</ListButton>);
    const row = screen.getByRole("button", { name: "BTC" });
    expect(row).toHaveAttribute("type", "button");
    expect(row).toHaveClass("w-full");
    await userEvent.click(row);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("aceita role=option/aria-selected (autocomplete) e aria-expanded (seção recolhível)", () => {
    const { rerender } = render(<ListButton role="option" aria-selected>BTC</ListButton>);
    expect(screen.getByRole("option", { name: "BTC" })).toHaveAttribute("aria-selected", "true");
    rerender(<ListButton aria-expanded={false}>Histórico</ListButton>);
    expect(screen.getByRole("button", { name: "Histórico" })).toHaveAttribute("aria-expanded", "false");
  });

  it("active pinta a linha; density e stacked mudam o layout", () => {
    const { rerender } = render(<ListButton>x</ListButton>);
    expect(screen.getByRole("button")).toHaveClass("hover:bg-surface", "px-2.5");
    rerender(<ListButton active density="md" layout="stacked">x</ListButton>);
    const row = screen.getByRole("button");
    expect(row).toHaveClass("bg-accent-muted", "px-3", "flex-col");
    expect(row).not.toHaveClass("justify-between");
  });
});
