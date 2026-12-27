import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { StatTile } from "./StatTile";

describe("StatTile", () => {
  it("renders label and value", () => {
    render(<StatTile label="Preço" value="$100" />);
    expect(screen.getByText("Preço")).toBeInTheDocument();
    expect(screen.getByText("$100")).toBeInTheDocument();
  });

  it("renders a delta only when deltaPct is provided", () => {
    const { rerender, container } = render(<StatTile label="l" value="v" />);
    expect(container.querySelector('[aria-label*="por cento"]')).toBeNull();
    rerender(<StatTile label="l" value="v" deltaPct={5} />);
    expect(screen.getByLabelText(/por cento/)).toBeInTheDocument();
  });

  it("renders a hint when provided", () => {
    render(<StatTile label="l" value="v" hint="detalhe" />);
    expect(screen.getByText("detalhe")).toBeInTheDocument();
  });
  it("variante kpi: ícone num quadradinho e número maior", () => {
    const { container } = render(
      <StatTile
        label="Alertas"
        value="58"
        variant="kpi"
        icon={<svg data-testid="ico" />}
        iconTone="positive"
      />,
    );
    expect(screen.getByTestId("ico").parentElement).toHaveClass("bg-positive-muted");
    expect(screen.getByText("58")).toHaveClass("text-2xl");
    expect(container.firstChild).toHaveClass("shadow-[var(--shadow-card)]");
  });

  it("trailing aparece à direita do número", () => {
    render(
      <StatTile
        variant="kpi"
        label="Alertas"
        value={58}
        trailing={<span data-testid="bars">barras</span>}
      />,
    );
    expect(screen.getByTestId("bars")).toBeInTheDocument();
    expect(screen.getByText("58")).toBeInTheDocument();
  });

  it("loading: mesmo cartão (rótulo visível), número/dica/ícone/trailing viram brilho e o bloco vira status", () => {
    render(
      <StatTile
        variant="kpi"
        label="Alertas na lista"
        value={0}
        hint="0 ainda não vistos"
        icon={<svg data-testid="ico" />}
        trailing={<span data-testid="bars">bars</span>}
        loading
        loadingLabel="Carregando os indicadores"
      />,
    );
    const tile = screen.getByRole("status", { name: "Carregando os indicadores" });
    expect(tile).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Alertas na lista")).toBeVisible();
    expect(screen.getByText("0")).toHaveClass("text-transparent");
    expect(screen.getByText("0 ainda não vistos")).toHaveClass("text-transparent");
    expect(screen.queryByTestId("ico")).toBeNull();
    expect(screen.getByTestId("bars").parentElement?.className).toMatch(/ds-shimmer/);
  });

  it("sem loading: nada de status nem brilho", () => {
    render(<StatTile variant="kpi" label="l" value={5} />);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByText("5")).not.toHaveClass("text-transparent");
  });
});
