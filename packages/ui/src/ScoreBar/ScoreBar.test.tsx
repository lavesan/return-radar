import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ScoreBar } from "./ScoreBar";

describe("ScoreBar", () => {
  it("exposes an accessible progressbar with the rounded value", () => {
    render(<ScoreBar label="Trend" value={87.6} />);
    const bar = screen.getByRole("progressbar", { name: "Trend" });
    expect(bar).toHaveAttribute("aria-valuenow", "88");
  });

  it("clamps values outside 0-100", () => {
    render(<ScoreBar label="x" value={140} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("colours the fill by band", () => {
    const { container, rerender } = render(<ScoreBar label="x" value={80} />);
    expect(container.querySelector(".bg-positive")).not.toBeNull();
    rerender(<ScoreBar label="x" value={50} />);
    expect(container.querySelector(".bg-warning")).not.toBeNull();
    rerender(<ScoreBar label="x" value={20} />);
    expect(container.querySelector(".bg-negative")).not.toBeNull();
  });

  it("uses the detail text in the aria-label when provided", () => {
    render(<ScoreBar label="Trend" value={50} detail="alinhamento +10" />);
    expect(screen.getByRole("progressbar", { name: "Trend: alinhamento +10" })).toBeInTheDocument();
  });

  it("escala 0–10 com número formatado (nota da IA): barra em 75%, aria 0–10, texto '7,5/10'", () => {
    render(<ScoreBar label="Nota da IA" value={7.5} max={10} display={(v) => `${v.toLocaleString("pt-BR")}/10`} />);
    const bar = screen.getByRole("progressbar", { name: "Nota da IA" });
    expect(bar).toHaveAttribute("aria-valuenow", "7.5");
    expect(bar).toHaveAttribute("aria-valuemax", "10");
    expect(screen.getByText("7,5/10")).toBeInTheDocument();
  });
});
