import type { Meta, StoryObj } from "@storybook/react-vite";
import { Settings } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";
import { IconButton } from "../IconButton/IconButton";
import { ListButton } from "../ListButton/ListButton";
import { Dropdown } from "./Dropdown";

const meta: Meta<typeof Dropdown> = {
  title: "Overlays/Dropdown",
  component: Dropdown,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof Dropdown>;

function Playground() {
  return (
    <Dropdown trigger={<IconButton label="Opções" icon={<Settings size={15} aria-hidden />} />}>
      <div className="p-1">
        <ListButton density="md" layout="start">
          Item um
        </ListButton>
        <ListButton density="md" layout="start">
          Item dois
        </ListButton>
      </div>
    </Dropdown>
  );
}

export const Default: Story = {
  render: () => <Playground />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Opções" }));
    await expect(within(document.body).getByText("Item um")).toBeVisible();
  },
};

/** Claro e escuro lado a lado — o painel já aberto em cada tema. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <Playground />
    </ThemeComparison>
  ),
  parameters: { layout: "padded" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const button of canvas.getAllByRole("button", { name: "Opções" })) {
      await userEvent.click(button);
    }
    await expectLightAndDark(canvasElement);
  },
};
