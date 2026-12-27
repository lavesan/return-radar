import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScoreRing } from "./ScoreRing";

describe("ScoreRing", () => {
  it("mostra a nota, o tom e o nome acessível", () => {
    render(<ScoreRing value={9} ariaLabel="Nota de realismo 9 de 10" />);
    const ring = screen.getByRole("img", { name: "Nota de realismo 9 de 10" });
    expect(ring).toHaveAttribute("data-tone", "positive");
    expect(ring).toHaveTextContent("9");
  });
  it("texto próprio e nota baixa em vermelho", () => {
    render(<ScoreRing value={2} display="2/10" />);
    const ring = screen.getByRole("img", { name: "Nota 2 de 10" });
    expect(ring).toHaveAttribute("data-tone", "negative");
    expect(ring).toHaveTextContent("2/10");
  });
});
