import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderApp } from "@/test/render";
import { AddReceiptSheet } from "./AddReceiptSheet";

const RECEIPT = "Centauro\n2026-12-20\nNike Pegasus 41 599.90\nSports socks 39.80\nTOTAL 639.70";

describe("AddReceiptSheet", () => {
  it("previews parsed items, fills store and date, and submits the validated input", async () => {
    const onSubmit = vi.fn();
    renderApp(<AddReceiptSheet open onClose={() => {}} onSubmit={onSubmit} />);
    await userEvent.click(screen.getByLabelText("Receipt text"));
    await userEvent.paste(RECEIPT);
    expect(await screen.findByText("2 items found")).toBeInTheDocument();
    expect(screen.getByLabelText("Store")).toHaveValue("Centauro");
    await userEvent.click(screen.getByRole("button", { name: "Save receipt" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0]![0]).toEqual({ store: "Centauro", purchasedAt: "2026-12-20", text: RECEIPT });
  });

  it("keeps save disabled until an item is found", () => {
    renderApp(<AddReceiptSheet open onClose={() => {}} onSubmit={() => {}} />);
    expect(screen.getByText(/No items found yet/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save receipt" })).toBeDisabled();
  });

  it("shows an error and closes with Cancel", async () => {
    const onClose = vi.fn();
    renderApp(<AddReceiptSheet open onClose={onClose} onSubmit={() => {}} error="No items found" />);
    expect(screen.getByRole("alert")).toHaveTextContent("No items found");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
  });
});
