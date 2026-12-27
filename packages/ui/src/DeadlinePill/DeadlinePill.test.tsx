import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DeadlinePill, deadlineAriaLabel } from "./DeadlinePill";

describe("DeadlinePill", () => {
  it("shows days left with a positive tone when there is plenty of time", () => {
    render(<DeadlinePill daysLeft={20} windowDays={30} />);
    const pill = screen.getByRole("img", { name: "20 dias restantes" });
    expect(pill).toHaveAttribute("data-urgency", "ok");
    expect(pill.className).toMatch(/text-positive/);
    expect(pill).toHaveTextContent("20d");
  });

  it("warns when close, and is urgent in the last days", () => {
    const { rerender } = render(<DeadlinePill daysLeft={7} windowDays={14} />);
    expect(screen.getByRole("img")).toHaveAttribute("data-urgency", "soon");
    rerender(<DeadlinePill daysLeft={2} windowDays={7} />);
    expect(screen.getByRole("img").className).toMatch(/text-negative/);
  });

  it("labels the last day and an expired deadline in words", () => {
    const { rerender } = render(<DeadlinePill daysLeft={0} />);
    expect(screen.getByRole("img", { name: "Último dia para devolver" })).toHaveTextContent("Hoje");
    rerender(<DeadlinePill daysLeft={-3} />);
    expect(screen.getByRole("img", { name: "Prazo vencido" })).toHaveTextContent("Venceu");
  });

  it("handles an unknown deadline and the small size", () => {
    render(<DeadlinePill daysLeft={null} size="sm" />);
    const pill = screen.getByRole("img", { name: "Prazo desconhecido" });
    expect(pill).toHaveTextContent("—");
    expect(pill.className).toMatch(/h-6/);
  });

  it("uses the singular for one day", () => {
    expect(deadlineAriaLabel(1)).toBe("1 dia restante");
  });
});
