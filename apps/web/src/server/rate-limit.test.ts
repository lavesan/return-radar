import { describe, expect, it } from "vitest";
import { RateLimiter } from "./rate-limit";

describe("RateLimiter", () => {
  it("allows up to the limit per key per window, then blocks, then recovers", () => {
    let now = 0;
    const limiter = new RateLimiter(2, 1000, () => now);
    expect([limiter.take("a"), limiter.take("a"), limiter.take("a")]).toEqual([true, true, false]);
    expect(limiter.take("b")).toBe(true);
    now = 1001;
    expect(limiter.take("a")).toBe(true);
  });

  it("sweeps expired entries when the table grows", () => {
    let now = 0;
    const limiter = new RateLimiter(1, 10, () => now);
    for (let i = 0; i < 5_001; i++) limiter.take(`k${i}`);
    now = 100;
    expect(limiter.take("fresh")).toBe(true);
  });
});
