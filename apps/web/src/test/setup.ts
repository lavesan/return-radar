import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { MemoryStorage } from "./memory-storage";
import { server } from "./server";

const storage = new MemoryStorage();
vi.stubGlobal("localStorage", storage);
Object.defineProperty(window, "localStorage", { value: storage, configurable: true });

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  cleanup();
  storage.clear();
});
afterAll(() => server.close());
