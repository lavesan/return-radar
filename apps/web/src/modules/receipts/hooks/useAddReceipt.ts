"use client";

import type { CreateReceiptInput } from "@repo/shared";
import { useCallback, useState } from "react";
import { addReceipt } from "../lib/add-receipt";
import type { Receipt } from "../lib/types";

/** Submit state around `addReceipt`: `submit` resolves with the saved receipt, or `null` and sets `error`. */
export function useAddReceipt() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(async (input: CreateReceiptInput): Promise<Receipt | null> => {
    setPending(true);
    setError(null);
    try {
      return await addReceipt(input);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível salvar o recibo.");
      return null;
    } finally {
      setPending(false);
    }
  }, []);

  const reset = useCallback(() => setError(null), []);
  return { submit, pending, error, reset };
}
