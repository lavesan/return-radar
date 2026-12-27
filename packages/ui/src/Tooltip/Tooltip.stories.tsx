import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { Tooltip } from "./Tooltip";

const meta: Meta<typeof Tooltip> = {
  title: "Feedback/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { label: "Registra que você entrou nesta operação, com o porquê.", children: <button type="button" className="rounded-md border border-border px-3 py-1.5 text-xs">Passe o mouse</button> },
  argTypes: { side: { control: "inline-radio", options: ["top", "bottom", "left", "right"] } },
};
export default meta;

type Story = StoryObj<typeof Tooltip>;

export const Default: Story = {
  args: { wide: true },
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByRole("button", { name: "Passe o mouse" }));
    await expect(await within(document.body).findByRole("tooltip")).toHaveTextContent("Registra que você entrou");
    await userEvent.unhover(within(canvasElement).getByRole("button", { name: "Passe o mouse" }));
  },
};

export const ShowsOnKeyboardFocus: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button", { name: "Passe o mouse" })).toHaveFocus();
    await expect(await within(document.body).findByRole("tooltip")).toBeInTheDocument();
  },
};

export const Panel: Story = { args: { panel: true, label: "Painel largo, pra explicações mais longas: várias frases, números e passos." } };

export const WithoutLabelRendersOnlyTheChild: Story = {
  args: { label: "" },
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByRole("button", { name: "Passe o mouse" }));
    await expect(within(document.body).queryByRole("tooltip")).toBeNull();
  },
};

/** Claro e escuro lado a lado — só o gatilho: o balão abre num portal (fora do painel) e pega o tema da barra do Storybook. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-col gap-2">
        <Tooltip label="Registra que você entrou nesta operação.">
          <button type="button" className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground">
            Passe o mouse
          </button>
        </Tooltip>
        <p className="text-[11px] text-muted-foreground">O balão abre num portal: troque o tema na barra pra ver no outro modo.</p>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
