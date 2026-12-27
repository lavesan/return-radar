import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Disclosure } from "../Disclosure/Disclosure";
import { ListButton } from "./ListButton";

const meta: Meta<typeof ListButton> = {
  title: "Inputs/ListButton",
  component: ListButton,
  tags: ["autodocs"],
  args: { onClick: fn() },
  argTypes: { density: { control: "inline-radio", options: ["none", "sm", "md"] } },
  decorators: [(Story) => <div className="w-72"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof ListButton>;

const Option = ({ symbol, name }: { symbol: string; name: string }) => (
  <>
    <span className="text-sm font-medium text-foreground">{symbol}</span>
    <span className="truncate text-xs text-muted-foreground">{name}</span>
  </>
);

export const Default: Story = {
  args: { children: <Option symbol="BTC" name="Bitcoin" /> },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: /BTC/ }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};
export const Active: Story = { args: { active: true, children: <Option symbol="ETH" name="Ethereum" /> } };
export const Stacked: Story = {
  args: {
    layout: "stacked",
    density: "md",
    children: (
      <>
        <span className="text-xs font-semibold text-foreground">SOL · rompimento</span>
        <span className="text-[11px] text-muted-foreground">há 3 min</span>
      </>
    ),
  },
};

// Seção recolhível (cabeçalho = ListButton com aria-expanded) — a animação de abrir/fechar em si
// é o componente `Disclosure` (packages/ui/src/Disclosure), que usa este ListButton por baixo.
export const CollapsibleSection: Story = {
  render: () => (
    <Disclosure summary="Contas anteriores · 2">
      <p className="text-xs text-muted-foreground">Conteúdo da seção.</p>
    </Disclosure>
  ),
  play: async ({ canvasElement }) => {
    const header = within(canvasElement).getByRole("button", { name: /Contas anteriores/ });
    await expect(header).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(header);
    await expect(header).toHaveAttribute("aria-expanded", "true");
    await expect(within(canvasElement).getByText("Conteúdo da seção.")).toBeInTheDocument();
  },
};

/** Claro e escuro lado a lado — opção, opção ativa, empilhada e seção recolhível. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-col gap-2">
        <ListButton><Option symbol="BTC" name="Bitcoin" /></ListButton>
        <ListButton active><Option symbol="ETH" name="Ethereum" /></ListButton>
        <ListButton layout="stacked" density="md">
          <span className="text-xs font-semibold text-foreground">SOL · rompimento</span>
          <span className="text-[11px] text-muted-foreground">há 3 min</span>
        </ListButton>
        <Disclosure summary="Contas anteriores · 2">
          <p className="text-xs text-muted-foreground">Conteúdo da seção.</p>
        </Disclosure>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
