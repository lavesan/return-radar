import type { Meta, StoryObj } from "@storybook/react-vite";
import { Paperclip } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { FilePicker } from "./FilePicker";

const meta: Meta<typeof FilePicker> = {
  title: "Inputs/FilePicker",
  component: FilePicker,
  tags: ["autodocs"],
  args: { children: "Anexar", multiple: true, onFiles: () => {} },
};
export default meta;

type Story = StoryObj<typeof FilePicker>;

function Playground() {
  const [names, setNames] = useState<string[]>([]);
  return (
    <div className="flex flex-col items-start gap-2">
      <FilePicker multiple icon={<Paperclip size={12} aria-hidden />} onFiles={(files) => setNames(Array.from(files).map((f) => f.name))}>
        Anexar
      </FilePicker>
      <p className="text-[11px] text-muted-foreground" data-testid="picked">{names.length ? names.join(", ") : "nenhum arquivo"}</p>
    </div>
  );
}

export const Default: Story = {
  render: () => <Playground />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.upload(canvas.getByTestId("file-picker-input"), [new File(["a"], "nota.txt", { type: "text/plain" })]);
    await expect(canvas.getByTestId("picked")).toHaveTextContent("nota.txt");
  },
};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Anexar" })).toBeDisabled();
  },
};

/** Claro e escuro lado a lado — normal e desabilitado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex gap-2">
        <FilePicker onFiles={() => {}} icon={<Paperclip size={12} aria-hidden />}>Anexar</FilePicker>
        <FilePicker onFiles={() => {}} disabled>Desabilitado</FilePicker>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
