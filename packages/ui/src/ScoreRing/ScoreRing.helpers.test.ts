import { describe, expect, it } from "vitest";
import { scoreRingFraction, scoreRingTone } from "./ScoreRing.helpers";

describe("ScoreRing helpers", () => {
  it("tom pela fração", () => {
    expect(scoreRingTone(9, 10)).toBe("positive");
    expect(scoreRingTone(7, 10)).toBe("accent");
    expect(scoreRingTone(5, 10)).toBe("warning");
    expect(scoreRingTone(2, 10)).toBe("negative");
    expect(scoreRingTone(3, 0)).toBe("negative");
  });
  it("fração presa entre 0 e 1", () => {
    expect(scoreRingFraction(12, 10)).toBe(1);
    expect(scoreRingFraction(-1, 10)).toBe(0);
    expect(scoreRingFraction(Number.NaN, 10)).toBe(0);
    expect(scoreRingFraction(5, 10)).toBe(0.5);
  });
});
