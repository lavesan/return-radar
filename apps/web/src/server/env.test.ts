import { describe, expect, it } from "vitest";
import { readServerEnv } from "./env";

describe("readServerEnv", () => {
  it("returns the key when set and undefined when blank or missing", () => {
    expect(readServerEnv({ PRICEMEND_API_KEY: " pm_x " }).pricemendKey).toBe("pm_x");
    expect(readServerEnv({ PRICEMEND_API_KEY: "" }).pricemendKey).toBeUndefined();
    expect(readServerEnv({}).pricemendKey).toBeUndefined();
  });
});
