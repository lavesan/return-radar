import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "./Card";
import { Badge } from "../Badge/Badge";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof Card> = {
  title: "Layout/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof Card>;

export const Basic: Story = {
  args: {
    title: "Estrutura de EMAs",
    subtitle: "Diário",
    children: <p className="text-sm text-muted-foreground">Conteúdo do cartão.</p>,
  },
};

export const WithActions: Story = {
  args: {
    title: "Desempenho",
    actions: <Badge tone="positive">+17,3%</Badge>,
    children: <p className="text-sm text-muted-foreground">1 mês</p>,
  },
};

export const Flush: Story = {
  args: {
    title: "Sem padding no corpo",
    flush: true,
    children: (
      <div className="p-4 text-sm text-muted-foreground">
        Use <code>flush</code> para tabelas e gráficos.
      </div>
    ),
  },
};

export const NoHeader: Story = {
  args: {
    children: <p className="text-sm text-muted-foreground">Cartão sem cabeçalho.</p>,
  },
};

/** Cartão com título, ação e corpo, claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <Card title="Desempenho" subtitle="Diário" actions={<Badge tone="positive">+17,3%</Badge>}>
        <p className="text-sm text-muted-foreground">Conteúdo do cartão.</p>
      </Card>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
