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
        { name: "Fone", priceCents: 34990, deadline: plus(2) },
        { name: "Tênis", priceCents: 59990, deadline: plus(20) },
        { name: "Camisa", priceCents: 22990, deadline: plus(-4) },
      ],
    },
  ]);
}

describe("DeadlinesScreen", () => {
  it("lists items soonest first with pills and the KPI summary", async () => {
    seed();
    renderApp(<DeadlinesScreen />);
    const list = await screen.findByRole("list", { name: "Itens por prazo" });
    expect([...list.querySelectorAll("p.truncate.text-sm")].map((p) => p.textContent)).toEqual(["Camisa", "Fone", "Tênis"]);
    expect(screen.getByRole("region", { name: "Resumo dos prazos" })).toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: /dia/i }).length).toBeGreaterThan(0);
  });

  it("applies the filter from the URL and updates the URL when the user switches it", async () => {
    seed();
    state.search = "prazo=vencidos";
    renderApp(<DeadlinesScreen />);
    expect(await screen.findByText("Camisa")).toBeInTheDocument();
    expect(screen.queryByText("Fone")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Vencem em 7 dias" }));
    expect(replace).toHaveBeenCalledWith("/?prazo=7dias");
    await userEvent.click(screen.getByRole("tab", { name: "Todos" }));
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("explains an empty filter and can clear it", async () => {
    seedReceipts([{ store: "Kabum", purchasedAt: "2026-12-01", items: [{ name: "Tênis", priceCents: 100, deadline: plus(20) }] }]);
    state.search = "prazo=vencidos";
    renderApp(<DeadlinesScreen />);
    expect(await screen.findByText("Nada neste filtro")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Ver todos" }));
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("shows the empty state, and loads the examples through the policy route", async () => {
    server.use(http.post("*/api/policy", () => HttpResponse.json({ windowDays: 30, source: "mock", confidence: "estimated", note: null })));
    renderApp(<DeadlinesScreen />);
    expect(await screen.findByText("Nenhum recibo ainda")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Carregar exemplos" }));
    await waitFor(() => expect(receiptStore.getSnapshot()).toHaveLength(4));
    expect(await screen.findByText("Monitor 27 polegadas")).toBeInTheDocument();
  });

  it("opens the detail panel and deletes the receipt from the browser", async () => {
    seed();
    renderApp(<DeadlinesScreen />);
    await userEvent.click(await screen.findByRole("button", { name: "Ver detalhes de Fone" }));
    expect(await screen.findByText("Origem do prazo")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Excluir recibo/ }));
    expect(await screen.findByText("Nenhum recibo ainda")).toBeInTheDocument();
    expect(receiptStore.getSnapshot()).toHaveLength(0);
  });
});
