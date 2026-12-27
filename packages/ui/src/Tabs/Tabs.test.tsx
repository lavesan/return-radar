import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tabs, type TabItem } from "./Tabs";

const TABS: TabItem[] = [
  { key: "a", label: "Aba A", content: <p>Conteúdo A</p> },
  { key: "b", label: "Aba B", content: <p>Conteúdo B</p> },
];

describe("Tabs", () => {
  it("marca a aba ativa com aria-selected e mostra só o painel dela", () => {
    render(<Tabs tabs={TABS} activeKey="a" onChange={() => {}} />);
    expect(screen.getByRole("tab", { name: "Aba A" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Aba B" })).toHaveAttribute("aria-selected", "false");
    expect(screen.getByText("Conteúdo A")).toBeInTheDocument();
    expect(screen.queryByText("Conteúdo B")).not.toBeInTheDocument();
  });

  it("é controlado: clicar chama onChange e não muda sozinho", async () => {
    const onChange = vi.fn();
    render(<Tabs tabs={TABS} activeKey="a" onChange={onChange} />);
    await userEvent.click(screen.getByRole("tab", { name: "Aba B" }));
    expect(onChange).toHaveBeenCalledWith("b");
    expect(screen.getByText("Conteúdo A")).toBeInTheDocument();
  });

  it("cruza tabpanel e tab por aria-controls/aria-labelledby", () => {
    render(<Tabs tabs={TABS} activeKey="a" onChange={() => {}} />);
    const tab = screen.getByRole("tab", { name: "Aba A" });
    const panel = screen.getByRole("tabpanel");
    expect(tab).toHaveAttribute("aria-controls", panel.id);
    expect(panel).toHaveAttribute("aria-labelledby", tab.id);
  });

  it("sem activeKey correspondente, cai pra primeira aba", () => {
    render(<Tabs tabs={TABS} activeKey="inexistente" onChange={() => {}} />);
    expect(screen.getByRole("tab", { name: "Aba A" })).toHaveAttribute("aria-selected", "true");
  });

  it("mostra o contador ao lado do rótulo e '9+' acima de nove (operações não vistas, 29/09/2026)", () => {
    render(
      <Tabs
        tabs={[
          { key: "a", label: "A", content: "a", badge: 3 },
          { key: "b", label: "B", content: "b", badge: 12 },
          { key: "c", label: "C", content: "c", badge: 0 },
        ]}
        activeKey="a"
        onChange={() => {}}
      />,
    );
    expect(screen.getByTestId("tab-badge-a")).toHaveTextContent("3");
    expect(screen.getByTestId("tab-badge-b")).toHaveTextContent("9+");
    expect(screen.queryByTestId("tab-badge-c")).toBeNull();
  });

  it("variant=pills: mesmas abas (tablist/tab/tabpanel), e o trailing na mesma linha", () => {
    render(
      <Tabs
        variant="pills"
        trailing={<span data-testid="extra">filtro</span>}
        tabs={[
          { key: "a", label: "Todos", content: <p>conteúdo A</p> },
          { key: "b", label: "Confirmado", content: <p>conteúdo B</p>, badge: 3 },
        ]}
        activeKey="a"
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole("tab", { name: "Todos" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Todos" })).toHaveClass("bg-accent");
    expect(screen.getByTestId("extra")).toBeInTheDocument();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("conteúdo A");
  });

  it("variant=side: menu lateral com ícone e explicação, mesmos papéis de aba", async () => {
    const onChange = vi.fn();
    render(
      <Tabs
        variant="side"
        tabs={[
          {
            key: "a",
            label: "Automatização",
            hint: "Robôs conectados",
            icon: <span>i</span>,
            content: <p>conteúdo A</p>,
          },
          { key: "b", label: "Banca", hint: "Capital e mão", content: <p>conteúdo B</p> },
        ]}
        activeKey="a"
        onChange={onChange}
      />,
    );
    expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");
    expect(screen.getByRole("tab", { name: /Automatização/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Robôs conectados")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: /Banca/ }));
    expect(onChange).toHaveBeenCalledWith("b");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("conteúdo A");
  });
});
