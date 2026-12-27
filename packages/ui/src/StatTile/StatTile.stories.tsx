import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { StatTile } from "./StatTile";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof StatTile> = {
  title: "Data/StatTile",
  component: StatTile,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof StatTile>;

export const Basic: Story = { args: { label: "Preço atual", value: "$109,46" } };

export const WithDelta: Story = {
  args: { label: "BTC 7d", value: "$61.240", deltaPct: 7.1 },
};

export const WithHint: Story = {
  args: {
    label: "Máxima 52S",
    value: "$15,20",
    deltaPct: -50.6,
    hint: "Distância do preço atual",
  },
};

export const Grid: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      <StatTile label="1S" value="+10,79%" deltaPct={10.79} />
      <StatTile label="1M" value="+17,28%" deltaPct={17.28} />
      <StatTile label="3M" value="-15,84%" deltaPct={-15.84} />
      <StatTile label="6M" value="-16,07%" deltaPct={-16.07} />
      <StatTile label="YTD" value="-38,99%" deltaPct={-38.99} />
      <StatTile label="1A" value="-68,94%" deltaPct={-68.94} />
    </div>
  ),
};

/** Simples, com variação e com dica, claro e escuro lado a lado. */
/** Faixa de indicadores do topo das telas (redesign 22/10/2026). */
export const Kpi: Story = {
  render: () => (
    <div className="grid w-[720px] grid-cols-4 gap-3">
      <StatTile
        variant="kpi"
        label="Alertas"
        value="58"
        icon={<span>●</span>}
        hint="12 confirmados"
      />
      <StatTile variant="kpi" label="Fortes" value="3" icon={<span>●</span>} iconTone="positive" />
      <StatTile
        variant="kpi"
        label="R:R médio T1"
        value="1,9"
        icon={<span>●</span>}
        iconTone="highlight"
      />
      <StatTile variant="kpi" label="Só teste" value="9" icon={<span>●</span>} iconTone="warning" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("58")).toBeVisible();
  },
};

/** Carregando: o mesmo cartão, com brilho no lugar do número — a altura é a mesma do carregado (sem pulo). */
export const KpiLoading: Story = {
  render: () => {
    const tile = (loading: boolean) => (
      <StatTile
        variant="kpi"
        label="Rompimentos confirmados"
        value={loading ? 0 : 12}
        hint={loading ? "0 só teste da média" : "4 só teste da média"}
        icon={<span>●</span>}
        iconTone="positive"
        loading={loading}
        loadingLabel="Carregando os indicadores"
      />
    );
    return (
      <div className="grid w-[480px] grid-cols-2 gap-3">
        <div data-testid="loading">{tile(true)}</div>
        <div data-testid="loaded">{tile(false)}</div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("status", { name: "Carregando os indicadores" })).toBeVisible();
    const h = (id: string) => c.getByTestId(id).getBoundingClientRect().height;
    await expect(h("loading")).toBe(h("loaded"));
  },
};

export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-wrap gap-3">
        <StatTile label="Preço atual" value="$109,46" />
        <StatTile label="BTC 7d" value="$61.240" deltaPct={7.1} />
        <StatTile
          label="Máxima 52S"
          value="$15,20"
          deltaPct={-50.6}
          hint="Distância do preço atual"
        />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
