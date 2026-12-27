import { parseStored, STORAGE_KEY, type StoredReceipt } from "./storage";

/**
 * The app's "database": the visitor's own `localStorage`. Nothing is sent anywhere — receipts never leave the browser.
 * Exposed as an external store so React re-renders on every change, including from another tab (`storage` event).
 */
let lastRaw: string | null | undefined;
let lastParsed: StoredReceipt[] = [];
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage blocked (private mode) — behave as empty
  }
}

function emit() {
  listeners.forEach((l) => l());
}

export const receiptStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
  /** Stable reference while the stored text is unchanged (required by `useSyncExternalStore`). */
  getSnapshot(): StoredReceipt[] {
    const raw = readRaw();
    if (raw !== lastRaw) {
      lastRaw = raw;
      lastParsed = parseStored(raw);
    }
    return lastParsed;
  },
  /** No storage on the server: `null` = "not loaded yet", so the UI shows its skeleton instead of a false empty state. */
  getServerSnapshot(): null {
    return null;
  },
  write(next: StoredReceipt[]) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      throw new Error("Não foi possível salvar no navegador (armazenamento cheio ou bloqueado).");
    }
    emit();
  },
  add(receipt: StoredReceipt) {
    receiptStore.write([receipt, ...receiptStore.getSnapshot()]);
  },
  remove(id: string) {
    receiptStore.write(receiptStore.getSnapshot().filter((r) => r.id !== id));
  },
  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* nothing to clear */
    }
    emit();
  },
};
