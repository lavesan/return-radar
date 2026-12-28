import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/policy", () => ({ getPolicyProvider: vi.fn() }));
vi.mock("@/server/log", () => ({ log: { warn: vi.fn() } }));
import { getPolicyProvider } from "@/server/policy";
import { POST } from "./route";

const call = (body: unknown, ip = "1.1.1.1") =>
  POST(new Request("http://x/api/policy", { method: "POST", headers: { "x-forwarded-for": ip, "content-type": "application/json" }, body: JSON.stringify(body) }));

describe("POST /api/policy", () => {
  it("returns the provider's policy for a valid request", async () => {
    const policy = { windowDays: 30, source: "mock", confidence: "estimated", note: null };
    vi.mocked(getPolicyProvider).mockReturnValue({ lookup: vi.fn().mockResolvedValue(policy) });
    const res = await call({ store: "Amazon", purchasedAt: "2026-12-20" }, "2.2.2.2");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(policy);
  });

  it("rejects a bad body with 400", async () => {
    const res = await call({ store: "", purchasedAt: "2026-02-31" }, "3.3.3.3");
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/Enter the store/);
    expect((await call("nope", "3.3.3.4")).status).toBe(400);
  });

  it("degrades a provider failure to the statutory fallback (never a 500)", async () => {
    vi.mocked(getPolicyProvider).mockReturnValue({ lookup: vi.fn().mockRejectedValue(new Error("down")) });
    const res = await call({ store: "Target", purchasedAt: "2026-12-20" }, "4.4.4.4");
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ source: "statutory", windowDays: 7 });
  });

  it("rate-limits a caller that floods the route", async () => {
    vi.mocked(getPolicyProvider).mockReturnValue({ lookup: vi.fn().mockResolvedValue({ windowDays: 7, source: "mock", confidence: "estimated", note: null }) });
    let last = 200;
    for (let i = 0; i < 32; i++) last = (await call({ store: "Zara", purchasedAt: "2026-12-20" }, "9.9.9.9")).status;
    expect(last).toBe(429);
  });
});
