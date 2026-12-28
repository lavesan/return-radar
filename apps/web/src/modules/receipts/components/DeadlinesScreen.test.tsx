import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { navigationMock, replace, state } from "@/test/navigation";
import { seedReceipts } from "@/test/fixtures";
import { renderApp } from "@/test/render";
import { server } from "@/test/server";
import { receiptStore } from "../lib/receipt-store";
import { DeadlinesScreen } from "./DeadlinesScreen";

vi.mock("next/navigation", () => navigationMock());

const today = new Date().toISOString().slice(0, 10);
const plus = (n: number) => new Date(Date.parse(`${today}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

beforeEach(() => {
  state.pathname = "/";
  state.search = "";
  replace.mockReset();
});

function seed() {
  seedReceipts([
    {
      store: "Kabum",
      purchasedAt: "2026-12-01",
      items: [
        { name: "Headphones", priceCents: 34990, deadline: plus(2) },
        { name: "Sneakers", priceCents: 59990, deadline: plus(20) },
        { name: "Shirt", priceCents: 22990, deadline: plus(-4) },
      ],
    },
  ]);
}

describe("DeadlinesScreen", () => {
  it("lists items soonest first with pills and the KPI summary", async () => {
    seed();
    renderApp(<DeadlinesScreen />);
    const list = await screen.findByRole("list", { name: "Items by deadline" });
    expect([...list.querySelectorAll("p.truncate.text-sm")].map((p) => p.textContent)).toEqual(["Shirt", "Headphones", "Sneakers"]);
    expect(screen.getByRole("region", { name: "Deadline summary" })).toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: /day/i }).length).toBeGreaterThan(0);
  });

  it("applies the filter from the URL and updates the URL when the user switches it", async () => {
    seed();
    state.search = "filter=expired";
    renderApp(<DeadlinesScreen />);
    expect(await screen.findByText("Shirt")).toBeInTheDocument();
    expect(screen.queryByText("Headphones")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Due in 7 days" }));
    expect(replace).toHaveBeenCalledWith("/?filter=7days");
    await userEvent.click(screen.getByRole("tab", { name: "All" }));
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("explains an empty filter and can clear it", async () => {
    seedReceipts([{ store: "Kabum", purchasedAt: "2026-12-01", items: [{ name: "Sneakers", priceCents: 100, deadline: plus(20) }] }]);
    state.search = "filter=expired";
    renderApp(<DeadlinesScreen />);
    expect(await screen.findByText("Nothing in this filter")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "View all" }));
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("shows the empty state, and loads the examples through the policy route", async () => {
    server.use(http.post("*/api/policy", () => HttpResponse.json({ windowDays: 30, source: "mock", confidence: "estimated", note: null })));
    renderApp(<DeadlinesScreen />);
    expect(await screen.findByText("No receipts yet")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Load examples" }));
    await waitFor(() => expect(receiptStore.getSnapshot()).toHaveLength(4));
    expect(await screen.findByText("27-inch monitor")).toBeInTheDocument();
  });

  it("opens the detail panel and deletes the receipt from the browser", async () => {
    seed();
    renderApp(<DeadlinesScreen />);
    await userEvent.click(await screen.findByRole("button", { name: "View details for Headphones" }));
    expect(await screen.findByText("Deadline source")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Delete receipt/ }));
    expect(await screen.findByText("No receipts yet")).toBeInTheDocument();
    expect(receiptStore.getSnapshot()).toHaveLength(0);
  });

  it("searches by item or store (debounced), shows a clear button, and clears", async () => {
    seed();
    renderApp(<DeadlinesScreen />);
    await screen.findByText("Shirt");
    const box = screen.getByRole("textbox", { name: "Search items" });
    await userEvent.type(box, "sneak");
    await waitFor(() => expect(screen.queryByText("Shirt")).not.toBeInTheDocument());
    expect(screen.getByText("Sneakers")).toBeInTheDocument();
    await userEvent.clear(box);
    await userEvent.type(box, "zzz");
    expect(await screen.findByText(/No matches for “zzz”/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(await screen.findByText("Shirt")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  });

  it("loads the list ten at a time", async () => {
    seedReceipts([{ store: "Bulk", purchasedAt: "2026-12-01", items: Array.from({ length: 23 }, (_, n) => ({ name: `Thing ${String(n).padStart(2, "0")}`, priceCents: 100 + n, deadline: plus(n + 1) })) }]);
    renderApp(<DeadlinesScreen />);
    const list = await screen.findByRole("list", { name: "Items by deadline" });
    expect(list.querySelectorAll("li")).toHaveLength(10);
    expect(screen.getByText("Showing 10 of 23")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(list.querySelectorAll("li")).toHaveLength(20);
    await userEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(list.querySelectorAll("li")).toHaveLength(23);
    expect(screen.queryByRole("button", { name: "Show more" })).not.toBeInTheDocument();
  });
});
