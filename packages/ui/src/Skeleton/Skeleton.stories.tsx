import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Skeleton, SkeletonCard, SkeletonRows, SkeletonStatTile } from "./Skeleton";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

const meta: Meta<typeof Skeleton> = {
  title: "Feedback/Skeleton",
  component: Skeleton,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof Skeleton>;

export const Line: Story = { args: { className: "h-4 w-48" } };
export const Lines: Story = { args: { lines: 4 } };
export const Card: Story = { render: () => <SkeletonCard className="w-72" /> };
export const StatTileAndRows: Story = {
  render: () => (
    <div className="flex w-[640px] flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <SkeletonStatTile />
        <SkeletonStatTile />
      </div>
      <SkeletonRows rows={4} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByTestId("skeleton-stat-tile")).toHaveLength(2);
  },
};
export const Grid: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  ),
};

/** Linha e cartão de carregamento, claro e escuro lado a lado. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-48" />
        <SkeletonCard className="w-64" />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
