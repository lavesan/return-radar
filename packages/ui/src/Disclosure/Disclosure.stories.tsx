import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Disclosure } from "./Disclosure";

const meta: Meta<typeof Disclosure> = {
  title: "Layout/Disclosure",
  component: Disclosure,
  tags: ["autodocs"],
  args: { summary: "Itens disponíveis · 6" },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof Disclosure>;

const coinList = (
  <ul className="flex flex-col gap-1 text-xs text-foreground">
    {["BTC · Bitcoin", "ETH · Ethereum", "SOL · Solana", "XRP · Ripple", "TRX · Tron", "DOGE · Dogecoin"].map((c) => (
      <li key={c} className="rounded px-1.5 py-1 hover:bg-surface">{c}</li>
    ))}
  </ul>
);

export const Default: Story = {
  args: { children: coinList },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: String(args.summary) });
    const content = canvas.getByTestId("disclosure-content");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    // O conteúdo fica sempre montado (não é `{open && ...}`) — um `getByText` de dentro dele NÃO
    // prova que está fechado (um `<span>` clicado tem bounding box próprio mesmo dentro de um
    // ancestral em 0px/overflow-hidden). A prova real é a altura do wrapper animado.
    expect(content.getBoundingClientRect().height).toBe(0);

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText("BTC · Bitcoin")).toBeInTheDocument();
    await waitFor(() => expect(content.getBoundingClientRect().height).toBeGreaterThan(0));

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(content.getBoundingClientRect().height).toBe(0));
  },
};

export const AbertoPorPadrao: Story = {
  args: { children: coinList, defaultOpen: true },
};

/** Modo controlado — o estado mora fora do componente (ex.: query string, Valdery 26/09/2026: os
 * checkboxes de /padroes viravam parâmetro da URL pra sobreviver a um reload). */
export const Controlado: Story = {
  render: (args) => {
    function Wrapper() {
      const [open, setOpen] = useState(false);
      return (
        <Disclosure {...args} open={open} onOpenChange={setOpen}>
          {coinList}
        </Disclosure>
      );
    }
    return <Wrapper />;
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: String(args.summary) });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  },
};

/** Claro e escuro lado a lado — fechado e aberto. */
/** Bloco de fim de página (redesign 22/10/2026): ícone, título, contagem e descrição. */
export const Secao: Story = {
  render: () => (
    <Disclosure
      variant="section"
      summary="Histórico de padrões"
      description="Instâncias passadas — confirmadas ou invalidadas"
      badge={<span className="rounded-full bg-neutral-muted px-1.5 text-[10px] text-muted-foreground">24</span>}
      icon={<span>⟲</span>}
    >
      <p className="text-sm text-foreground">Conteúdo do histórico</p>
    </Disclosure>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: /Histórico de padrões/ });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "true");
  },
};

export const LightAndDark: Story = {
  render: (args) => (
    <ThemeComparison stacked>
      <div className="flex flex-col gap-3">
        <Disclosure {...args} summary="Fechado">
          {coinList}
        </Disclosure>
        <Disclosure {...args} summary="Aberto" defaultOpen>
          {coinList}
        </Disclosure>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
