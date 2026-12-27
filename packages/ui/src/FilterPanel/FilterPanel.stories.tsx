import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Chip } from "../Chip/Chip";
import { SearchInput } from "../SearchInput/SearchInput";
import { SegmentedControl } from "../SegmentedControl/SegmentedControl";
import { Switch } from "../Switch/Switch";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { FilterPanel } from "./FilterPanel";

const meta: Meta<typeof FilterPanel> = { title: "Inputs/FilterPanel", component: FilterPanel, tags: ["autodocs"] };
export default meta;
type Story = StoryObj<typeof FilterPanel>;

function Demo() {
  const [dir, setDir] = useState<"" | "LONG" | "SHORT">("");
  const [win, setWin] = useState<"ALL" | "FULL">("ALL");
  const active = (dir ? 1 : 0) + (win !== "ALL" ? 1 : 0);
  return (
    <FilterPanel
      testId="demo"
      top={<SearchInput size="sm" className="w-full sm:w-72" placeholder="Buscar moeda…" aria-label="Buscar moeda" />}
      topAside={<span className="rounded-full bg-accent-muted px-2 py-1 text-[11px] font-semibold text-accent">12 itens</span>}
      activeCount={active}
      onClear={() => { setDir(""); setWin("ALL"); }}
      groups={[
        { key: "dir", title: "Direção", hint: "LONG = alta, SHORT = baixa", content: (
          <div className="flex gap-1.5">
            <Chip size="sm" selected={dir === "LONG"} onClick={() => setDir(dir === "LONG" ? "" : "LONG")}>LONG</Chip>
            <Chip size="sm" selected={dir === "SHORT"} onClick={() => setDir(dir === "SHORT" ? "" : "SHORT")}>SHORT</Chip>
          </div>
        ) },
        { key: "win", title: "Janela", content: <SegmentedControl ariaLabel="Janela" size="sm" value={win} onChange={setWin} options={[{ value: "ALL", label: "Todas" }, { value: "FULL", label: "Desde 2020" }]} /> },
      ]}
    />
  );
}

export const Default: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "LONG" }));
    await expect(c.getByTestId("demo-active")).toHaveTextContent("Filtros ativos: 1");
    await userEvent.click(c.getByTestId("demo-clear"));
    await expect(c.getByTestId("demo-active")).toHaveTextContent("Nenhum filtro ativo");
  },
};

/** Um cartão só, com grupos que ficam à mostra mesmo no celular (`alwaysVisible`) e um selo ao lado do título (`aside`). */
export const SingleCardWithPinnedGroup: Story = {
  render: function Render() {
    const [hide, setHide] = useState(true);
    return (
      <FilterPanel
        testId="pinned"
        singleCard
        activeCount={0}
        onClear={() => {}}
        top={<SearchInput size="sm" className="w-full sm:w-72" placeholder="Buscar moeda…" aria-label="Buscar moeda" />}
        groups={[
          { key: "qualidade", title: "Qualidade do plano", alwaysVisible: true, hint: "O que a tela esconde com o filtro ligado.",
            aside: <span className="rounded-full bg-neutral-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">3 ocultos</span>,
            content: (
              <label className="flex min-h-8 items-center gap-2 text-xs text-foreground">
                <Switch checked={hide} onCheckedChange={setHide} aria-label="Retorno/risco fraco" /> Retorno/risco fraco
              </label>
            ) },
          { key: "dir", title: "Direção", content: <Chip size="sm">LONG</Chip> },
        ]}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const filter = c.getByRole("switch", { name: "Retorno/risco fraco" });
    await expect(c.getByText("3 ocultos")).toBeVisible();
    await expect(filter).toBeChecked();
    await userEvent.click(filter);
    await expect(filter).not.toBeChecked();
    await expect(c.getByTestId("pinned-active")).toHaveTextContent("Nenhum filtro ativo");
  },
};

/** Claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <Demo />
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
