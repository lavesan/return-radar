"use client";

import { useCallback, useState } from "react";
import { addReceipt } from "../lib/add-receipt";
import { exampleReceipts } from "../lib/examples";

/** Adds the example receipts (US stores, real policy lookups) one after the other. */
export function useLoadExamples() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setPending(true);
    setError(null);
    try {
      for (const input of exampleReceipts()) await addReceipt(input);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível carregar os exemplos.");
    } finally {
      setPending(false);
    }
  }, []);

  return { load, pending, error };
}
