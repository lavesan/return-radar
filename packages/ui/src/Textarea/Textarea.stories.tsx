import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Textarea } from "./Textarea";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof Textarea> = {
  title: "Inputs/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  args: { "aria-label": "Justificativa", placeholder: "Ex.: fechou acima da zona, confluências a favor, tenho caixa…" },
};
export default meta;

type Story = StoryObj<typeof Textarea>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByLabelText("Justificativa");
    await userEvent.type(box, "linha 1{enter}linha 2");
    await expect(box).toHaveValue("linha 1\nlinha 2");
  },
};

export const FixedHeight: Story = { args: { resize: "none", rows: 2, placeholder: "Pergunte sobre operações ou padrões gráficos…" } };

export const WithText: Story = { args: { defaultValue: "Entrei porque a estrutura está limpa e tenho caixa.", rows: 3 } };

export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("Justificativa")).toHaveAttribute("aria-invalid", "true");
  },
};

/** Normal, preenchido, erro e desabilitado, claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex w-64 flex-col gap-2">
        <Textarea aria-label="normal" placeholder="Justificativa…" rows={2} />
        <Textarea aria-label="preenchido" defaultValue="Entrei porque a estrutura está limpa." rows={2} />
        <Textarea aria-label="erro" invalid rows={2} />
        <Textarea aria-label="desabilitado" disabled rows={2} defaultValue="travado" />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
