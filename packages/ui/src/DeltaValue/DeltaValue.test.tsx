import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { DeltaValue } from "./DeltaValue";

describe("DeltaValue", () => {
  it("shows a plus sign and positive tone for gains", () => {
    render(<DeltaValue value={17.28} />);
    const el = screen.getByLabelText(/alta de 17,28 por cento/i);
    expect(el.textContent).toBe("+17,28%");
    expect(el.className).toMatch(/text-positive/);
  });

  it("shows negative tone for losses without a plus sign", () => {
    render(<DeltaValue value={-15.84} />);
    const el = screen.getByLabelText(/queda de 15,84 por cento/i);
    expect(el.textContent).toBe("-15,84%");
    expect(el.className).toMatch(/text-negative/);
  });

  it("renders an em dash for nullish / non-finite values", () => {
    const { rerender } = render(<DeltaValue value={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();
    rerender(<DeltaValue value={Number.NaN} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("honours the digits prop", () => {
    render(<DeltaValue value={5} digits={0} />);
    expect(screen.getByLabelText(/por cento/).textContent).toBe("+5%");
  });

  it("can hide the sign text", () => {
    render(<DeltaValue value={3} showSign={false} />);
    expect(screen.getByLabelText(/por cento/).textContent).toBe("3,00%");
  });
});
