import { describe, expect, it } from "vitest";
import { nextIndex, typeaheadIndex } from "./Select.helpers";

describe("nextIndex", () => {
  it("anda com as setas presa às bordas; Home/End vão às pontas; outra tecla não navega", () => {
    expect(nextIndex("ArrowDown", 0, 3)).toBe(1);
    expect(nextIndex("ArrowDown", 2, 3)).toBe(2);
    expect(nextIndex("ArrowUp", 0, 3)).toBe(0);
    expect(nextIndex("Home", 2, 3)).toBe(0);
    expect(nextIndex("End", 0, 3)).toBe(2);
    expect(nextIndex("PageDown", 0, 20)).toBe(8);
    expect(nextIndex("PageUp", 3, 20)).toBe(0);
    expect(nextIndex("a", 0, 3)).toBeNull();
    expect(nextIndex("ArrowDown", 0, 0)).toBeNull();
  });
});

describe("typeaheadIndex", () => {
  const labels = ["Todos", "Só LONG", "Só SHORT", "Ainda não analisei", "Ações"];
  it("pula pra opção que começa com o texto, sem diferença de maiúscula/acento", () => {
    expect(typeaheadIndex(labels, "ai", 0)).toBe(3);
    expect(typeaheadIndex(labels, "ac", 0)).toBe(4);
  });
  it("a mesma letra repetida percorre as opções com aquela inicial", () => {
    expect(typeaheadIndex(labels, "s", 0)).toBe(1);
    expect(typeaheadIndex(labels, "s", 1)).toBe(2);
    expect(typeaheadIndex(labels, "ss", 1)).toBe(2);
  });
  it("nada bate ou texto vazio: null", () => {
    expect(typeaheadIndex(labels, "zz", 0)).toBeNull();
    expect(typeaheadIndex(labels, "", 0)).toBeNull();
  });
});
