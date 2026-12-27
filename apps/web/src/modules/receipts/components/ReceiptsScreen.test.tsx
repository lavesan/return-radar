import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { seedReceipts } from "@/test/fixtures";
import { renderApp } from "@/test/render";
import { ReceiptsScreen } from "./ReceiptsScreen";

describe("ReceiptsScreen", () => {
  it("lists receipts newest first with item count and total", async () => {
    seedReceipts([
      { store: "Antiga", purchasedAt: "2026-11-01", items: [{ name: "A", priceCents: 100, deadline: null }] },
      { store: "Centauro", purchasedAt: "2026-12-20", items: [{ name: "B", priceCents: 5000, deadline: null }, { name: "C", priceCents: 1000, deadline: null }] },
    ]);
    renderApp(<ReceiptsScreen />);
    const rows = await screen.findAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Centauro");
    expect(rows[0]).toHaveTextContent("2 itens");
    expect(rows[0]).toHaveTextContent("60,00");
    expect(rows[1]).toHaveTextContent("Antiga");
  });

  it("shows the empty state", async () => {
    renderApp(<ReceiptsScreen />);
    expect(await screen.findByText("Nenhum recibo salvo")).toBeInTheDocument();
  });
});
