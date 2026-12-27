import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FilterPanel } from "./FilterPanel";

describe("FilterPanel", () => {
  it("mostra a linha de cima, os grupos rotulados, o contador e o Limpar", async () => {
    const onClear = vi.fn();
    const { rerender } = render(
      <FilterPanel testId="f" top={<input aria-label="Buscar" />} topAside={<span>10 itens</span>} activeCount={0} onClear={onClear}
        groups={[{ key: "a", title: "Direção", hint: "LONG ou SHORT", content: <button type="button">LONG</button> }, { key: "b", title: "Decisão", content: <span>x</span> }]} />,
    );
    expect(screen.getByLabelText("Buscar")).toBeInTheDocument();
    expect(screen.getByText("10 itens")).toBeInTheDocument();
    expect(screen.getByText("Direção")).toBeInTheDocument();
    expect(screen.getByLabelText("O que é: Direção")).toBeInTheDocument();
    expect(screen.queryByLabelText("O que é: Decisão")).toBeNull();
    expect(screen.getByTestId("f-active")).toHaveTextContent("Nenhum filtro ativo");
    expect(screen.getByTestId("f-clear")).toBeDisabled();
    expect(screen.getByTestId("f-toggle")).toHaveTextContent("Filtros");
    rerender(<FilterPanel testId="f" activeCount={2} onClear={onClear} groups={[{ key: "a", title: "Direção", content: <span /> }]} />);
    expect(screen.getByTestId("f-active")).toHaveTextContent("Filtros ativos: 2");
    expect(screen.getByTestId("f-toggle")).toHaveTextContent("Filtros (2)");
    await userEvent.click(screen.getByTestId("f-clear"));
    expect(onClear).toHaveBeenCalled();
  });

  it("o botão 'Filtros' abre e fecha o painel (celular)", async () => {
    render(<FilterPanel testId="f" activeCount={0} onClear={() => {}} groups={[{ key: "a", title: "A", content: <span /> }]} />);
    const panel = screen.getByTestId("f-panel");
    expect(panel.className).toContain("hidden");
    await userEvent.click(screen.getByTestId("f-toggle"));
    expect(screen.getByTestId("f-toggle")).toHaveAttribute("aria-expanded", "true");
    expect(panel.className).not.toContain(" hidden");
  });

  it("grupo alwaysVisible: no celular o painel não some; os outros grupos e o rodapé ficam atrás do botão", async () => {
    render(
      <FilterPanel testId="f" singleCard activeCount={0} onClear={() => {}}
        groups={[{ key: "p", title: "Fixo", aside: <span>2 ocultos</span>, alwaysVisible: true, content: <span>fixo</span> }, { key: "o", title: "Outro", content: <span>outro</span> }]} />,
    );
    const panel = screen.getByTestId("f-panel");
    const group = (key: string) => panel.querySelector(`[data-filter-group="${key}"]`)!;
    const footer = screen.getByTestId("f-active").parentElement!;
    expect(screen.getByText("2 ocultos")).toBeInTheDocument();
    expect(screen.getByTestId("f").className).toContain("border");
    expect(panel.className).not.toContain("hidden");
    expect(group("p").className).not.toContain("max-lg:hidden");
    expect(group("o").className).toContain("max-lg:hidden");
    expect(footer.className).toContain("max-lg:hidden");
    await userEvent.click(screen.getByTestId("f-toggle"));
    expect(group("o").className).not.toContain("max-lg:hidden");
    expect(footer.className).not.toContain("max-lg:hidden");
  });
});
