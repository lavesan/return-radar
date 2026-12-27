import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScoreBar } from "./ScoreBar";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof ScoreBar> = {
  title: "Data/ScoreBar",
  component: ScoreBar,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof ScoreBar>;

export const High: Story = { args: { label: "Tendência", value: 88 } };
export const Mid: Story = { args: { label: "Momentum", value: 52 } };
export const Low: Story = { args: { label: "Risco", value: 30 } };

export const Breakdown: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-3">
      <ScoreBar label="Trend" value={88} />
      <ScoreBar label="Momentum" value={74} />
      <ScoreBar label="Setup histórico" value={69} />
      <ScoreBar label="Volume" value={82} />
      <ScoreBar label="Derivativos" value={61} />
      <ScoreBar label="Ambiente de mercado" value={77} />
      <ScoreBar label="Risco" value={58} />
      <ScoreBar label="Composto" value={76} emphasis />
    </div>
  ),
};

/** Escala 0–10 com o número formatado — a nota da "Análise da IA" (Marcos, 02/10 e 07/10/2026). */
export const NotaDeZeroADez: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-3">
      <ScoreBar label="Nota da IA" value={7.5} max={10} display={(v) => `${v.toLocaleString("pt-BR")}/10`} emphasis />
      <ScoreBar label="Nota da IA" value={5} max={10} display={(v) => `${v.toLocaleString("pt-BR")}/10`} />
      <ScoreBar label="Nota da IA" value={3} max={10} display={(v) => `${v.toLocaleString("pt-BR")}/10`} />
    </div>
  ),
};

/** Alto, médio e baixo, claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex w-64 flex-col gap-3">
        <ScoreBar label="Tendência" value={88} />
        <ScoreBar label="Momentum" value={52} />
        <ScoreBar label="Risco" value={30} />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
