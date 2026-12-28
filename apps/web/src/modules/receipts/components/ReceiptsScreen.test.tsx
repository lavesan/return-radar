import userEvent from "@testing-library/user-event";
import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { seedReceipts } from "@/test/fixtures";
import { renderApp } from "@/test/render";
import { ReceiptsScreen } from "./ReceiptsScreen";

describe("ReceiptsScreen", () => {
  it("lists receipts newest first with item count and total", async () => {
    seedReceipts([
      { store: "Old", purchasedAt: "2026-11-01", items: [{ name: "A", priceCents: 100, deadline: null }] },
      { store: "Centauro", purchasedAt: "2026-12-20", items: [{ name: "B", priceCents: 5000, deadline: null }, { name: "C", priceCents: 1000, deadline: null }] },
    ]);
    renderApp(<ReceiptsScreen />);
    const rows = await screen.findAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Centauro");
    expect(rows[0]).toHaveTextContent("2 items");
    expect(rows[0]).toHaveTextContent("60.00");
    expect(rows[1]).toHaveTextContent("Old");
  });

  it("shows the empty state", async () => {
    renderApp(<ReceiptsScreen />);
    expect(await screen.findByText("No receipts saved")).toBeInTheDocument();
  });

  it("searches receipts by store or item", async () => {
    seedReceipts([
      { store: "Old", purchasedAt: "2026-11-01", items: [{ name: "A", priceCents: 100, deadline: null }] },
      { store: "Centauro", purchasedAt: "2026-12-20", items: [{ name: "Sneakers", priceCents: 5000, deadline: null }] },
    ]);
    renderApp(<ReceiptsScreen />);
    await screen.findAllByRole("listitem");
    await userEvent.type(screen.getByRole("textbox", { name: "Search receipts" }), "sneak");
    await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(1));
    expect(screen.getByText("Centauro")).toBeInTheDocument();
  });
});
