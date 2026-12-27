import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sparkline } from "./Sparkline";

describe("Sparkline", () => {
  it("desenha a linha com o tom da tendência e nome acessível quando pedido", () => {
    render(<Sparkline values={[5000, 5100, 5600]} ariaLabel="Patrimônio da conta" />);
    const svg = screen.getByRole("img", { name: "Patrimônio da conta" });
    expect(svg).toHaveAttribute("data-tone", "positive");
    expect(svg.querySelectorAll("path")).toHaveLength(2);
  });
  it("caiu = negativo; tom fixo vence o automático; menos de 2 pontos não desenha", () => {
    const { container, rerender } = render(<Sparkline values={[5000, 4000]} />);
    expect(container.querySelector("svg")).toHaveAttribute("data-tone", "negative");
    rerender(<Sparkline values={[5000, 4000]} tone="accent" fill={false} />);
    expect(container.querySelector("svg")).toHaveAttribute("data-tone", "accent");
    expect(container.querySelectorAll("path")).toHaveLength(1);
    rerender(<Sparkline values={[1]} />);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("kind=bars: uma barra por valor, a última cheia", () => {
    const { container } = render(<Sparkline values={[1, 3, 0, 5]} kind="bars" tone="accent" ariaLabel="Alertas por dia" />);
    const svg = screen.getByRole("img", { name: "Alertas por dia" });
    expect(svg).toHaveAttribute("data-kind", "bars");
    const rects = container.querySelectorAll("rect");
    expect(rects).toHaveLength(4);
    expect(rects[3]).toHaveAttribute("opacity", "1");
  });
});
