"use client";

import { useState, type ReactNode } from "react";
import { useToast } from "@repo/ui";
import { AddReceiptSheet } from "@/modules/receipts";
import { useAddReceipt } from "@/modules/receipts/hooks/useAddReceipt";
import { AppShell } from "./AppShell";

/** The shell plus the one global "Adicionar recibo" sheet, reachable from every screen. */
export function AppFrame({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { submit, pending, error, reset } = useAddReceipt();
  const { showToast } = useToast();

  const close = () => {
    setOpen(false);
    reset();
  };

  return (
    <>
      <AppShell onAdd={() => setOpen(true)}>{children}</AppShell>
      <AddReceiptSheet
        open={open}
        onClose={close}
        submitting={pending}
        error={error}
        onSubmit={async (input) => {
          const receipt = await submit(input);
          if (!receipt) return;
          close();
          showToast({ tone: "positive", message: `${receipt.items.length} ${receipt.items.length === 1 ? "item salvo" : "itens salvos"} de ${receipt.store}.` });
        }}
      />
    </>
  );
}
