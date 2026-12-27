import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check, Download, Sparkles, X } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { IconButton } from "./IconButton";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof IconButton> = {
  title: "Inputs/IconButton",
  component: IconButton,
  tags: ["autodocs"],
  args: { label: "Baixar PDF", icon: <Download size={14} />, onClick: fn() },
  argTypes: {
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["surface", "ghost"] },
    tooltipSide: { control: "inline-radio", options: ["top", "bottom", "left", "right"] },
  },
};
export default meta;

type Story = StoryObj<typeof IconButton>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", { name: "Baixar PDF" });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <IconButton key={size} {...args} size={size} label={`Tamanho ${size}`} icon={<Sparkles size={14} />} />
      ))}
    </div>
  ),
};

export const Toggle: Story = {
  render: (args) => (
    <div className="flex items-center gap-1">
      <IconButton {...args} label="Entrei" tooltip="Registra que você entrou nesta operação, com o porquê." icon={<Check size={13} />} shape="circle" size="xs" pressed pressedTone="positive" />
      <IconButton {...args} label="Não entrei" icon={<X size={13} />} shape="circle" size="xs" pressed={false} pressedTone="negative" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Entrei" })).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("button", { name: "Não entrei" })).toHaveAttribute("aria-pressed", "false");
  },
};

export const Ghost: Story = { args: { variant: "ghost", label: "Fechar", icon: <X size={14} /> } };

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", { name: "Baixar PDF" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const ShowsItsLabelInATooltip: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByRole("button", { name: "Baixar PDF" }));
    await expect(await within(document.body).findByRole("tooltip")).toHaveTextContent("Baixar PDF");
  },
};

/** Superfície, fantasma e desabilitado, claro e escuro lado a lado. (O tooltip abre num portal e pega o tema da barra.) */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex items-center gap-2">
        <IconButton label="Superfície" icon={<Sparkles size={14} />} />
        <IconButton label="Fantasma" variant="ghost" icon={<X size={14} />} />
        <IconButton label="Desabilitado" icon={<Download size={14} />} disabled />
        <IconButton label="Entrei" icon={<Check size={13} />} shape="circle" size="xs" pressed pressedTone="positive" />
        <IconButton label="Não entrei" icon={<X size={13} />} shape="circle" size="xs" pressed pressedTone="negative" />
        <IconButton label="Desligado" icon={<X size={13} />} shape="circle" size="xs" pressed={false} />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
