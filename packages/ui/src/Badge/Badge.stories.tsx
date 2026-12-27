import type { Meta, StoryObj } from "@storybook/react-vite";
import { TrendingUp } from "lucide-react";
import { Badge } from "./Badge";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof Badge> = {
  title: "Data/Badge",
  component: Badge,
  tags: ["autodocs"],
  args: { children: "Bullish" },
};
export default meta;

type Story = StoryObj<typeof Badge>;

export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge tone="positive">Favorável</Badge>
      <Badge tone="negative">Desfavorável</Badge>
      <Badge tone="neutral">Neutro</Badge>
      <Badge tone="warning">Atenção</Badge>
      <Badge tone="accent">Info</Badge>
    </div>
  ),
};

export const WithIcon: Story = {
  args: { tone: "positive", icon: <TrendingUp size={12} />, children: "Alta" },
};

export const Small: Story = { args: { size: "sm", tone: "warning", children: "RSI alto" } };

/** Todos os tons, claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-wrap gap-2">
        <Badge tone="positive">Favorável</Badge>
        <Badge tone="negative">Desfavorável</Badge>
        <Badge tone="neutral">Neutro</Badge>
        <Badge tone="warning">Atenção</Badge>
        <Badge tone="accent">Info</Badge>
        <Badge size="sm" tone="warning">RSI alto</Badge>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
