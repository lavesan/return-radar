import { describe, expect, it } from "vitest";
import {
  dateToValue,
  daysInMonth,
  formatDateTimeValue,
  getCalendarCells,
  getYearOptions,
  isDayDisabled,
  isDayOutOfRange,
  isRealDate,
  maskDateTimeInput,
  parseDateTimeInput,
  splitDateTimeValue,
  valueToDate,
} from "./date-time.helpers";

describe("isRealDate / daysInMonth", () => {
  it("aceita datas que existem e recusa as que não existem", () => {
    expect(isRealDate(2026, 9, 21)).toBe(true);
    expect(isRealDate(2026, 2, 31)).toBe(false);
    expect(isRealDate(2026, 4, 31)).toBe(false);
    expect(isRealDate(2026, 13, 1)).toBe(false);
    expect(isRealDate(2026, 0, 10)).toBe(false);
    expect(isRealDate(2026, 5, 0)).toBe(false);
  });
  it("ano bissexto: 29/02 só em ano bissexto (inclusive a regra do século)", () => {
    expect(isRealDate(2024, 2, 29)).toBe(true);
    expect(isRealDate(2026, 2, 29)).toBe(false);
    expect(isRealDate(2100, 2, 29)).toBe(false);
    expect(isRealDate(2000, 2, 29)).toBe(true);
    expect(daysInMonth(2024, 1)).toBe(29);
    expect(daysInMonth(2026, 1)).toBe(28);
  });
  it("ano fora do intervalo razoável é recusado (evita 0002 e 9999 digitados sem querer)", () => {
    expect(isRealDate(1899, 1, 1)).toBe(false);
    expect(isRealDate(2201, 1, 1)).toBe(false);
  });
});

describe("maskDateTimeInput", () => {
  it("insere / espaço e : conforme os dígitos entram", () => {
    expect(maskDateTimeInput("1")).toBe("1");
    expect(maskDateTimeInput("15")).toBe("15");
    expect(maskDateTimeInput("150")).toBe("15/0");
    expect(maskDateTimeInput("15032026")).toBe("15/03/2026");
    expect(maskDateTimeInput("150320261")).toBe("15/03/2026 1");
    expect(maskDateTimeInput("15032026143")).toBe("15/03/2026 14:3");
    expect(maskDateTimeInput("153202614309")).toBe("15/32/0261 43:09");
  });
  it("ignora tudo que não é dígito e cola texto já formatado", () => {
    expect(maskDateTimeInput("15/03/2026 14:30")).toBe("15/03/2026 14:30");
    expect(maskDateTimeInput("abc15-03-2026 14h30")).toBe("15/03/2026 14:30");
  });
  it("limita ao tamanho da máscara", () => {
    expect(maskDateTimeInput("1503202614309999")).toBe("15/03/2026 14:30");
    expect(maskDateTimeInput("150320261430", false)).toBe("15/03/2026");
  });
  it("apagar é natural: sem dígitos sobra vazio, e apagar um separador só tira o dígito anterior", () => {
    expect(maskDateTimeInput("")).toBe("");
    expect(maskDateTimeInput("15/03/")).toBe("15/03");
    expect(maskDateTimeInput("15/03")).toBe("15/03");
    expect(maskDateTimeInput("15/0")).toBe("15/0");
  });
});

describe("formatDateTimeValue / splitDateTimeValue / valueToDate / dateToValue", () => {
  it("formata o valor local no texto do campo", () => {
    expect(formatDateTimeValue("2026-09-21T14:05")).toBe("21/09/2026 14:05");
    expect(formatDateTimeValue("2026-09-21", false)).toBe("21/09/2026");
    expect(formatDateTimeValue("")).toBe("");
    expect(formatDateTimeValue("lixo")).toBe("");
  });
  it("separa e junta data e hora", () => {
    expect(splitDateTimeValue("2026-09-21T14:05")).toEqual({ date: "2026-09-21", time: "14:05" });
    expect(splitDateTimeValue("2026-09-21")).toEqual({ date: "2026-09-21", time: "" });
    expect(splitDateTimeValue("")).toEqual({ date: "", time: "" });
  });
  it("valueToDate devolve null pra data irreal", () => {
    expect(valueToDate("2026-02-31T10:00")).toBeNull();
    expect(valueToDate("2026-09-21T24:00")).toBeNull();
    expect(valueToDate("2026-09-21T14:05")?.getHours()).toBe(14);
  });
  it("dateToValue faz a volta em hora local", () => {
    expect(dateToValue(new Date(2026, 8, 21, 14, 5))).toBe("2026-09-21T14:05");
    expect(dateToValue(new Date(2026, 8, 21, 14, 5), false)).toBe("2026-09-21");
  });
});

describe("parseDateTimeInput", () => {
  it("vazio, incompleto, inválido e válido", () => {
    expect(parseDateTimeInput("").state).toBe("empty");
    expect(parseDateTimeInput("   ").state).toBe("empty");
    expect(parseDateTimeInput("15/03/2026").state).toBe("incomplete");
    expect(parseDateTimeInput("15/03/2026 14:3").state).toBe("incomplete");
    expect(parseDateTimeInput("15/03/2026 14:30")).toEqual({ state: "valid", value: "2026-03-15T14:30", error: null });
  });
  it("NUNCA corrige uma data que não existe: 31/02 é inválido (não vira 03/03)", () => {
    expect(parseDateTimeInput("31/02/2026 10:00")).toEqual({ state: "invalid", value: "", error: "date" });
    expect(parseDateTimeInput("29/02/2026 10:00").error).toBe("date");
    expect(parseDateTimeInput("29/02/2024 10:00").state).toBe("valid");
    expect(parseDateTimeInput("15/13/2026 10:00").error).toBe("date");
    expect(parseDateTimeInput("00/01/2026 10:00").error).toBe("date");
  });
  it("hora e minuto fora do relógio são inválidos", () => {
    expect(parseDateTimeInput("15/03/2026 24:00").error).toBe("time");
    expect(parseDateTimeInput("15/03/2026 23:60").error).toBe("time");
    expect(parseDateTimeInput("15/03/2026 23:59").state).toBe("valid");
    expect(parseDateTimeInput("15/03/2026 00:00").state).toBe("valid");
  });
  it("respeita min e max (com ou sem hora)", () => {
    const opts = { min: "2026-01-01", max: "2026-09-21T15:00" };
    expect(parseDateTimeInput("31/12/2025 23:59", opts).error).toBe("min");
    expect(parseDateTimeInput("01/01/2026 00:00", opts).state).toBe("valid");
    expect(parseDateTimeInput("21/09/2026 15:00", opts).state).toBe("valid");
    expect(parseDateTimeInput("21/09/2026 15:01", opts).error).toBe("max");
  });
  it("sem hora (só data)", () => {
    expect(parseDateTimeInput("15/03/2026", { withTime: false })).toEqual({ state: "valid", value: "2026-03-15", error: null });
    expect(parseDateTimeInput("15/03/202", { withTime: false }).state).toBe("incomplete");
    expect(parseDateTimeInput("31/04/2026", { withTime: false }).error).toBe("date");
  });
});

describe("calendário", () => {
  it("42 células começando no domingo, com os dias vizinhos marcados fora do mês", () => {
    const cells = getCalendarCells(2026, 8); // setembro/2026 começa numa terça
    expect(cells).toHaveLength(42);
    expect(new Date(cells[0]!.year, cells[0]!.monthIndex, cells[0]!.day).getDay()).toBe(0);
    expect(cells.filter((c) => c.inMonth)).toHaveLength(30);
    expect(cells.find((c) => c.inMonth)!.day).toBe(1);
    expect(cells[0]!.inMonth).toBe(false);
  });
  it("desabilita dias fora de min/max", () => {
    expect(isDayOutOfRange(2026, 8, 20, undefined, "2026-09-21T10:00")).toBe(false);
    expect(isDayOutOfRange(2026, 8, 21, undefined, "2026-09-21T10:00")).toBe(false);
    expect(isDayOutOfRange(2026, 8, 22, undefined, "2026-09-21T10:00")).toBe(true);
    expect(isDayOutOfRange(2026, 0, 1, "2026-01-02")).toBe(true);
  });
  it("isDayDisabled: sem selectableDates é igual a isDayOutOfRange; com a lista, só os dias dela ficam habilitados", () => {
    expect(isDayDisabled(2026, 8, 21, undefined, undefined, undefined)).toBe(false);
    const selectable = new Set(["2026-09-20", "2026-09-22"]);
    expect(isDayDisabled(2026, 8, 20, undefined, undefined, selectable)).toBe(false);
    expect(isDayDisabled(2026, 8, 21, undefined, undefined, selectable)).toBe(true);
    expect(isDayDisabled(2026, 8, 22, undefined, undefined, selectable)).toBe(false);
    // min/max continuam valendo mesmo com a lista (os dois precisam passar).
    expect(isDayDisabled(2026, 8, 22, undefined, "2026-09-21T10:00", selectable)).toBe(true);
  });
  it("anos do seletor: do mais novo ao mais antigo, respeitando min/max e garantindo o ano em vista", () => {
    const years = getYearOptions(2026, undefined, undefined, new Date(2026, 8, 21));
    expect(years[0]).toBe(2031);
    expect(years.at(-1)).toBe(1996);
    expect(getYearOptions(2026, "2025-01-01", "2026-12-31")).toEqual([2026, 2025]);
    expect(getYearOptions(2010, "2025-01-01", "2026-12-31")).toContain(2010);
  });
});
