import type { Meta, StoryObj } from "@storybook/react-vite";
import { Receipt } from "lucide-react";
import { expect, within } from "storybook/test";
import { Button } from "../Button/Button";
import { EmptyState } from "./EmptyState";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof EmptyState> = {
  title: "Feedback/EmptyState",
  component: EmptyState,
  tags: ["autodocs"],
  args: {
    icon: <Receipt size={28} />,
    title: "Nenhum recibo ainda",
    description: "Cole o texto de uma compra e o app calcula o último dia de cada item.",
    action: <Button>Adicionar recibo</Button>,
  },
};
export default meta;

type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Adicionar recibo" })).toBeInTheDocument();
  },
};

export const TitleOnly: Story = { args: { icon: undefined, description: undefined, action: undefined } };

/** Claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: (args) => (
    <ThemeComparison stacked>
      <EmptyState {...args} />
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
