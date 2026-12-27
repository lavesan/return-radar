import { describe, expect, it, vi } from "vitest";
import type { ReturnPolicy } from "@repo/shared";
import { FallbackPolicyProvider } from "./fallback-policy.provider";

const policy = (note: string): ReturnPolicy => ({ windowDays: 30, deadline: "2027-01-01", source: "pricemend", confidence: "estimated", note });

describe("FallbackPolicyProvider", () => {
  it("uses the primary and never touches the secondary when the primary answers", async () => {
    const secondary = { lookup: vi.fn() };
    const result = await new FallbackPolicyProvider({ lookup: async () => policy("primary") }, secondary).lookup("Target", "2026-12-01");
    expect(result.note).toBe("primary");
    expect(secondary.lookup).not.toHaveBeenCalled();
  });

  it("asks the secondary when the primary throws, and throws only when both do", async () => {
    const boom = { lookup: async () => { throw new Error("down"); } };
    expect((await new FallbackPolicyProvider(boom, { lookup: async () => policy("secondary") }).lookup("Target", "2026-12-01")).note).toBe("secondary");
    await expect(new FallbackPolicyProvider(boom, boom).lookup("Target", "2026-12-01")).rejects.toThrow("down");
  });
});
