import { describe, expect, it } from "vitest";
import { linePath, scaleY, trendTone } from "./Sparkline.helpers";

describe("Sparkline helpers", () => {
  it("scaleY: maior valor em cima, faixa nula no meio", () => {
    expect(scaleY(10, 0, 10, 100, 0)).toBe(0);
    expect(scaleY(0, 0, 10, 100, 0)).toBe(100);
    expect(scaleY(5, 5, 5, 40)).toBe(20);
  });
  it("linePath: pontos distribuídos na largura; menos de 2 pontos não desenha", () => {
    expect(linePath([0, 10], 100, 50)).toBe("M0.00 48.00 L100.00 2.00");
    expect(linePath([1], 100, 50)).toBe("");
  });
  it("trendTone: compara o primeiro e o último", () => {
    expect(trendTone([1, 3])).toBe("positive");
    expect(trendTone([3, 1])).toBe("negative");
    expect(trendTone([2, 2])).toBe("neutral");
    expect(trendTone([])).toBe("neutral");
  });
});
