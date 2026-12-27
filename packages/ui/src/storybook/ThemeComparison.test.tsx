import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThemeComparison } from "./ThemeComparison";

describe("ThemeComparison", () => {
  it("renderiza o filho uma vez no painel claro e uma no escuro, cada painel com a classe do seu tema", () => {
    render(
      <ThemeComparison label="Estado">
        <span>conteúdo</span>
      </ThemeComparison>,
    );
    expect(screen.getAllByText("conteúdo")).toHaveLength(2);
    expect(screen.getByTestId("theme-panel-light")).toHaveClass("light");
    expect(screen.getByTestId("theme-panel-dark")).toHaveClass("dark");
    expect(screen.getByText("Estado")).toBeInTheDocument();
  });

  it("stacked empilha os painéis", () => {
    render(
      <ThemeComparison stacked>
        <span>x</span>
      </ThemeComparison>,
    );
    expect(screen.getByTestId("theme-panel-light").parentElement).toHaveClass("flex-col");
  });
});
