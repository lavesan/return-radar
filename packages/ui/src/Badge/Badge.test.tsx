import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Badge } from "./Badge";

describe("Badge", () => {
  it("applies the tone class", () => {
    render(<Badge tone="positive">ok</Badge>);
    expect(screen.getByText("ok").className).toMatch(/text-positive/);
  });

  it("defaults to the neutral tone", () => {
    render(<Badge>n</Badge>);
    expect(screen.getByText("n").className).toMatch(/text-muted-foreground/);
  });

  it("renders an icon alongside the label", () => {
    render(<Badge icon={<svg data-testid="i" />}>x</Badge>);
    expect(screen.getByTestId("i")).toBeInTheDocument();
  });

  it("supports the small size", () => {
    render(<Badge size="sm">s</Badge>);
    expect(screen.getByText("s").className).toMatch(/text-\[11px\]/);
  });
});
