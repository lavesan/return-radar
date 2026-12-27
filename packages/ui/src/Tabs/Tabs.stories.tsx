import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Tabs, type TabItem } from "./Tabs";

const DEMO_TABS: TabItem[] = [
  {
    key: "config",
    label: "Configurações",
    content: <p className="text-sm text-foreground">Conteúdo de Configurações.</p>,
  },
  {
    key: "auto",
    label: "Automatização",
    content: <p className="text-sm text-foreground">Conteúdo de Automatização.</p>,
  },
  {
    key: "telegram",
    label: "Telegram",
    content: <p className="text-sm text-foreground">Conteúdo de Telegram.</p>,
  },
];

const meta: Meta<typeof Tabs> = {
  title: "Navigation/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  args: { tabs: DEMO_TABS, activeKey: "config", onChange: () => {} },
};
export default meta;

type Story = StoryObj<typeof Tabs>;

function Stateful({ initial = "config" }: { initial?: string }) {
  const [activeKey, setActiveKey] = useState(initial);
  return <Tabs tabs={DEMO_TABS} activeKey={activeKey} onChange={setActiveKey} />;
}

export const Default: Story = {
  render: () => <Stateful />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const auto = canvas.getByRole("tab", { name: "Automatização" });
    await expect(canvas.getByRole("tab", { name: "Configurações" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.click(auto);
    await expect(auto).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByText("Conteúdo de Automatização.")).toBeInTheDocument();
  },
};

export const SecondTabActive: Story = { render: () => <Stateful initial="telegram" /> };

/** Contador de itens não vistos ao lado do rótulo (ex.: itens novos em /itens). */
export const WithBadges: Story = {
  args: {
    tabs: DEMO_TABS.map((t, i) => ({ ...t, badge: [3, 12, 0][i] })),
    activeKey: DEMO_TABS[0]!.key,
    onChange: () => {},
  },
};

/** Claro e escuro lado a lado. */
export const Pills: Story = {
  render: () => {
    const [key, setKey] = useState("todos");
    return (
      <Tabs
        variant="pills"
        activeKey={key}
        onChange={setKey}
        tabs={[
          { key: "todos", label: "Todos", content: <p className="text-sm">Todos os alertas</p> },
          {
            key: "a",
            label: "Em formação",
            badge: 11,
            content: <p className="text-sm">Em formação</p>,
          },
          {
            key: "b",
            label: "Confirmado",
            badge: 7,
            content: <p className="text-sm">Confirmados</p>,
          },
        ]}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: /Confirmado/ }));
    await expect(canvas.getByRole("tab", { name: /Confirmado/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  },
};

export const Side: Story = {
  render: () => {
    const [key, setKey] = useState("auto");
    return (
      <Tabs
        variant="side"
        activeKey={key}
        onChange={setKey}
        tabs={[
          {
            key: "auto",
            label: "Automatização",
            hint: "Conexões REAL e DEMO dos robôs",
            icon: <span>⚙</span>,
            content: <p className="text-sm">Conexões</p>,
          },
          {
            key: "banca",
            label: "Banca",
            hint: "Capital e tamanho de mão",
            icon: <span>$</span>,
            content: <p className="text-sm">Banca</p>,
          },
        ]}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: /Banca/ }));
    await expect(canvas.getByRole("tab", { name: /Banca/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  },
};

export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <Stateful />
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
