import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Card } from "./Card";

describe("Card", () => {
  it("renders a header only when title/subtitle/actions are provided", () => {
    const { container, rerender } = render(<Card>body</Card>);
    expect(container.querySelector("header")).toBeNull();

    rerender(
      <Card title="Título" subtitle="Sub" actions={<button>a</button>}>
        body
      </Card>,
    );
    expect(screen.getByRole("heading", { name: "Título" })).toBeInTheDocument();
    expect(screen.getByText("Sub")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "a" })).toBeInTheDocument();
  });

  it("drops body padding when flush", () => {
    const { container } = render(
      <Card flush>
        <span>x</span>
      </Card>,
    );
    const body = container.querySelector("span")!.parentElement!;
    expect(body.className).not.toMatch(/\bp-4\b/);
  });

  it("passes through a custom className to the section", () => {
    const { container } = render(<Card className="custom-x">y</Card>);
    expect(container.querySelector("section")!.className).toMatch(/custom-x/);
  });
});
