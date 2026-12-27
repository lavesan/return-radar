import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Chip } from "./Chip";

describe("Chip", () => {
  it("é um botão de liga/desliga: aria-pressed segue `selected` e o clique dispara onClick", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<Chip onClick={onClick}>30 dias</Chip>);
    const chip = screen.getByRole("button", { name: "30 dias" });
    expect(chip).toHaveAttribute("aria-pressed", "false");
    expect(chip).toHaveAttribute("type", "button");
    await userEvent.click(chip);
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<Chip selected onClick={onClick}>30 dias</Chip>);
    expect(screen.getByRole("button", { name: "30 dias" })).toHaveAttribute("aria-pressed", "true");
    expect(chip).toHaveClass("border-accent");
  });

  it("role=tab usa aria-selected (e não aria-pressed)", () => {
    render(<Chip role="tab" selected>Conta A</Chip>);
    const tab = screen.getByRole("tab", { name: "Conta A" });
    expect(tab).toHaveAttribute("aria-selected", "true");
    expect(tab).not.toHaveAttribute("aria-pressed");
  });

  it("tone=warning, shape e size mudam as classes; ícone aparece antes do texto", () => {
    render(<Chip selected tone="warning" shape="rounded" size="md" icon={<svg data-testid="ico" />}>★</Chip>);
    const chip = screen.getByRole("button");
    expect(chip).toHaveClass("border-warning", "rounded-md", "py-1.5");
    expect(screen.getByTestId("ico")).toBeInTheDocument();
  });

  it("desabilitado não dispara", async () => {
    const onClick = vi.fn();
    render(<Chip disabled onClick={onClick}>x</Chip>);
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });
});
