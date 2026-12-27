import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { receiptStore } from "../lib/receipt-store";
import { SeedOnFirstVisit } from "./SeedOnFirstVisit";

describe("SeedOnFirstVisit", () => {
  it("gives a first-time visitor the built-in purchases", () => {
    render(<SeedOnFirstVisit />);
    expect(receiptStore.getSnapshot().length).toBeGreaterThan(0);
  });
});
