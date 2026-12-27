import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SegmentedControl } from "./SegmentedControl";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof SegmentedControl> = {
  title: "Inputs/SegmentedControl",
  component: SegmentedControl,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof SegmentedControl>;

const TIMEFRAMES = ["30m", "1h", "4h", "1D", "1W", "1M"] as const;

export const Timeframes: Story = {
  render: () => {
    const [value, setValue] = useState<(typeof TIMEFRAMES)[number]>("4h");
    return (
      <SegmentedControl
        ariaLabel="Tempo gráfico"
        value={value}
        onChange={setValue}
        options={TIMEFRAMES.map((t) => ({ value: t, label: t }))}
      />
    );
  },
};

export const WithDisabled: Story = {
  render: () => {
    const [value, setValue] = useState("perp");
    return (
      <SegmentedControl
        ariaLabel="Mercado"
        value={value}
        onChange={setValue}
        options={[
          { value: "perp", label: "Perpétuo USDT" },
          { value: "spot", label: "Spot", disabled: true },
        ]}
      />
    );
  },
};

/** Uma opção ativa, claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <SegmentedControl
        ariaLabel="Tempo gráfico"
        value="4h"
        onChange={() => {}}
        options={["30m", "1h", "4h", "1D"].map((t) => ({ value: t, label: t }))}
      />
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
