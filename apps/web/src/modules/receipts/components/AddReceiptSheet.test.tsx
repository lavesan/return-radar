import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderApp } from "@/test/render";
import { AddReceiptSheet } from "./AddReceiptSheet";

const RECEIPT = "Centauro\n20/12/2026\nTênis Nike Pegasus 41 599,90\nMeia esportiva 39,80\nTOTAL 639,70";

describe("AddReceiptSheet", () => {
  it("previews parsed items, fills store and date, and submits the validated input", async () => {
    const onSubmit = vi.fn();
    renderApp(<AddReceiptSheet open onClose={() => {}} onSubmit={onSubmit} />);
    await userEvent.click(screen.getByLabelText("Texto do recibo"));
    await userEvent.paste(RECEIPT);
    expect(await screen.findByText("2 itens encontrados")).toBeInTheDocument();
    expect(screen.getByLabelText("Loja")).toHaveValue("Centauro");
    await userEvent.click(screen.getByRole("button", { name: "Salvar recibo" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0]![0]).toEqual({ store: "Centauro", purchasedAt: "2026-12-20", text: RECEIPT });
  });

  it("keeps save disabled until an item is found", () => {
    renderApp(<AddReceiptSheet open onClose={() => {}} onSubmit={() => {}} />);
    expect(screen.getByText(/Nenhum item encontrado ainda/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salvar recibo" })).toBeDisabled();
  });

  it("shows an error and closes with Cancelar", async () => {
    const onClose = vi.fn();
    renderApp(<AddReceiptSheet open onClose={onClose} onSubmit={() => {}} error="Não encontrei nenhum item" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Não encontrei nenhum item");
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalled();
  });
});
