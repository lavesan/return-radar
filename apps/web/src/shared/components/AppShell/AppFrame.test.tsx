import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { navigationMock } from "@/test/navigation";
import { renderApp } from "@/test/render";
import { server } from "@/test/server";
import { receiptStore } from "@/modules/receipts/lib/receipt-store";
import { AppFrame } from "./AppFrame";

vi.mock("next/navigation", () => navigationMock());

describe("AppFrame", () => {
  it("renders navigation and the page, and opens the add-receipt sheet", async () => {
    renderApp(<AppFrame><p>home</p></AppFrame>);
    expect(screen.getByText("home")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Principal" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Prazos", current: "page" })).toHaveLength(2); // sidebar + bottom bar
    await userEvent.click(screen.getAllByRole("button", { name: "Adicionar recibo" })[0]!);
    expect(await screen.findByLabelText("Texto do recibo")).toBeInTheDocument();
  });

  it("saves a receipt in the browser, closes the sheet and toasts", async () => {
    server.use(http.post("*/api/policy", () => HttpResponse.json({ windowDays: 7, source: "mock", confidence: "estimated", note: null })));
    renderApp(<AppFrame><p>home</p></AppFrame>);
    await userEvent.click(screen.getAllByRole("button", { name: "Adicionar recibo" })[0]!);
    await userEvent.click(await screen.findByLabelText("Texto do recibo"));
    await userEvent.paste("Zara\n20/12/2026\nCamisa linho 229,90");
    await userEvent.click(await screen.findByRole("button", { name: "Salvar recibo" }));
    expect(await screen.findByText(/1 item salvo de Zara/)).toBeInTheDocument();
    expect(receiptStore.getSnapshot()).toHaveLength(1);
  });

  it("shows a rate-limit message in the sheet instead of closing it", async () => {
    server.use(http.post("*/api/policy", () => HttpResponse.json({ error: "Muitas consultas" }, { status: 429 })));
    renderApp(<AppFrame><p>home</p></AppFrame>);
    await userEvent.click(screen.getAllByRole("button", { name: "Adicionar recibo" })[0]!);
    await userEvent.click(await screen.findByLabelText("Texto do recibo"));
    await userEvent.paste("Zara\n20/12/2026\nCamisa linho 229,90");
    await userEvent.click(await screen.findByRole("button", { name: "Salvar recibo" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Muitas consultas");
    expect(receiptStore.getSnapshot()).toHaveLength(0);
  });
});
