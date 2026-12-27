import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Skeleton, SkeletonCard, SkeletonRows, SkeletonStatTile } from "./Skeleton";

describe("Skeleton", () => {
  it("renders a single element by default", () => {
    const { container } = render(<Skeleton className="h-4" />);
    expect(container.querySelectorAll("[class*=ds-shimmer]")).toHaveLength(1);
  });

  it("renders multiple lines when lines > 1", () => {
    const { container } = render(<Skeleton lines={3} />);
    expect(container.querySelectorAll("[class*=ds-shimmer]")).toHaveLength(3);
  });

  it("SkeletonCard exposes a loading status", () => {
    render(<SkeletonCard />);
    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
  });

  it("SkeletonStatTile e SkeletonRows anunciam o carregamento no formato do conteúdo", () => {
    render(
      <>
        <SkeletonStatTile />
        <SkeletonRows rows={3} />
      </>,
    );
    expect(screen.getAllByRole("status", { name: "Carregando" })).toHaveLength(2);
    expect(screen.getByTestId("skeleton-rows").children).toHaveLength(3);
  });
});
