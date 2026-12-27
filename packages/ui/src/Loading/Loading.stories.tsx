import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Loading } from "./Loading";

const meta: Meta<typeof Loading> = {
  title: "Feedback/Loading",
  component: Loading,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { delayMs: 0 },
};
export default meta;

type Story = StoryObj<typeof Loading>;

/** O padrão: tamanho médio, centralizado no bloco, sem texto. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole("status", { name: "Carregando" });
    await expect(status).toBeVisible();
    await expect(status).toHaveAttribute("aria-live", "polite");
  },
};

/** Com texto abaixo — o texto vira o nome acessível. */
export const WithLabel: Story = {
  args: { label: "Carregando save points…" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("status", { name: "Carregando save points…" })).toBeVisible();
  },
};

/** `inline` pequeno: pra sentinel de infinite scroll, item de lista ou dentro de um botão. */
export const InlineSmall: Story = {
  render: (args) => (
    <p className="text-xs text-muted-foreground">
      <Loading {...args} /> Carregando mais…
    </p>
  ),
  args: { size: "sm", fill: "inline" },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole("status");
    await expect(status).toBeVisible();
    await expect(status).toHaveAttribute("data-size", "sm");
  },
};

/** `lg`: tela inteira / bloco grande. */
export const Large: Story = { args: { size: "lg", label: "Processando o histórico completo…" } };

/** Com atraso: nada aparece nos primeiros 150ms (resposta rápida não pisca), depois o spinner entra. */
export const Delayed: Story = {
  args: { delayMs: 150, label: "Só aparece depois de 150ms" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("status")).toBeNull();
    await expect(canvas.getByTestId("loading-pending")).toBeInTheDocument();
    await expect(await canvas.findByRole("status", {}, { timeout: 1000 })).toBeVisible();
  },
};

/** Claro e escuro lado a lado — os três tamanhos, com e sem texto. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <Loading size="sm" fill="inline" delayMs={0} />
          <Loading size="md" fill="inline" delayMs={0} />
          <Loading size="lg" fill="inline" delayMs={0} />
        </div>
        <div className="rounded-md border border-border bg-surface-elevated">
          <Loading label="Carregando…" delayMs={0} />
        </div>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
