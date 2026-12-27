/**
 * Regras puras do `DateTimePicker`: máscara de digitação, validação de data REAL (31/02 e 29/02 de ano não bissexto não passam),
 * conversão pro valor local "YYYY-MM-DDTHH:mm" (o mesmo formato do `<input type="datetime-local">`) e as contas do calendário.
 * Tudo em hora LOCAL; nada aqui olha fuso.
 */

export type DateTimeInputState = "empty" | "incomplete" | "invalid" | "valid";
export type DateTimeInputError = "date" | "time" | "min" | "max";

export interface ParsedDateTime {
  state: DateTimeInputState;
  /** Valor local normalizado ("YYYY-MM-DDTHH:mm" ou "YYYY-MM-DD" sem hora) — só quando `state === "valid"`. */
  value: string;
  /** Por que é inválido (só quando `state === "invalid"`). */
  error: DateTimeInputError | null;
}

export const MIN_YEAR = 1900;
export const MAX_YEAR = 2200;

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/** Dia, mês (1–12) e ano formam uma data que existe no calendário? */
export function isRealDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < MIN_YEAR || year > MAX_YEAR || month < 1 || month > 12 || day < 1) return false;
  return day <= daysInMonth(year, month - 1);
}

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

/**
 * Digitação livre → "DD/MM/AAAA HH:mm" (ou "DD/MM/AAAA" sem hora). Só os DÍGITOS contam: as barras, o espaço e os dois-pontos são
 * refeitos a partir deles, então apagar com backspace, colar "15032026 1430" ou digitar tudo colado funciona igual — e apagar um
 * separador remove o dígito anterior sem travar.
 */
export function maskDateTimeInput(raw: string, withTime = true): string {
  const digits = raw.replace(/\D/g, "").slice(0, withTime ? 12 : 8);
  const day = digits.slice(0, 2);
  const month = digits.slice(2, 4);
  const year = digits.slice(4, 8);
  const hour = digits.slice(8, 10);
  const minute = digits.slice(10, 12);
  const date = [day, month, year].filter(Boolean).join("/");
  if (!withTime || !hour) return date;
  return `${date} ${[hour, minute].filter(Boolean).join(":")}`;
}

/** Valor local → texto do campo. Vazio/ilegível vira "". */
export function formatDateTimeValue(value: string, withTime = true): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(value);
  if (!match) return "";
  const [, y, mo, d, h, mi] = match;
  const date = `${d}/${mo}/${y}`;
  return withTime && h !== undefined ? `${date} ${h}:${mi}` : date;
}

/** Separa "YYYY-MM-DDTHH:mm" em data e hora (a hora vem "" quando não há). */
export function splitDateTimeValue(value: string): { date: string; time: string } {
  const [date = "", time = ""] = value.split("T");
  return { date, time: time.slice(0, 5) };
}

export function joinDateTimeValue(date: string, time: string, withTime = true): string {
  return withTime ? `${date}T${time}` : date;
}

/** Valor local → `Date` (hora local). `null` se não for uma data real. */
export function valueToDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(value);
  if (!match) return null;
  const [, y, mo, d, h = "0", mi = "0"] = match;
  if (!isRealDate(Number(y), Number(mo), Number(d))) return null;
  if (Number(h) > 23 || Number(mi) > 59) return null;
  return new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi));
}

export function dateToValue(date: Date, withTime = true): string {
  const day = `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return withTime ? `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}` : day;
}

/**
 * Texto do campo → estado + valor. `empty` (nada digitado), `incomplete` (faltam dígitos), `invalid` (completo mas irreal ou fora de
 * `min`/`max`), `valid` (`value` preenchido). Nunca chuta: 31/02 é inválido, não vira 03/03.
 */
export function parseDateTimeInput(masked: string, opts: { withTime?: boolean; min?: string; max?: string } = {}): ParsedDateTime {
  const withTime = opts.withTime ?? true;
  const digits = masked.replace(/\D/g, "");
  if (digits.length === 0) return { state: "empty", value: "", error: null };
  if (digits.length < (withTime ? 12 : 8)) return { state: "incomplete", value: "", error: null };
  const day = Number(digits.slice(0, 2));
  const month = Number(digits.slice(2, 4));
  const year = Number(digits.slice(4, 8));
  if (!isRealDate(year, month, day)) return { state: "invalid", value: "", error: "date" };
  const hour = withTime ? Number(digits.slice(8, 10)) : 0;
  const minute = withTime ? Number(digits.slice(10, 12)) : 0;
  if (hour > 23 || minute > 59) return { state: "invalid", value: "", error: "time" };
  const value = dateToValue(new Date(year, month - 1, day, hour, minute), withTime);
  if (opts.min && value < normalizeLimit(opts.min, withTime)) return { state: "invalid", value: "", error: "min" };
  if (opts.max && value > normalizeLimit(opts.max, withTime)) return { state: "invalid", value: "", error: "max" };
  return { state: "valid", value, error: null };
}

/** `min`/`max` podem vir com ou sem hora; comparação em texto funciona porque o formato é ISO local. */
function normalizeLimit(limit: string, withTime: boolean): string {
  if (withTime) return limit.length === 10 ? `${limit}T00:00` : limit;
  return limit.slice(0, 10);
}

/** Dia (sem hora) fora do intervalo `min`/`max`? Usado pra desabilitar dias no calendário. */
export function isDayOutOfRange(year: number, monthIndex: number, day: number, min?: string, max?: string): boolean {
  const iso = `${pad(year, 4)}-${pad(monthIndex + 1)}-${pad(day)}`;
  if (min && iso < min.slice(0, 10)) return true;
  if (max && iso > max.slice(0, 10)) return true;
  return false;
}

/** Dia fora de `min`/`max` OU (quando `selectableDates` é dado) fora dessa lista — usado quando só
 * alguns dias pontuais podem ser escolhidos (ex.: só os dias que têm algum dado de verdade). */
export function isDayDisabled(year: number, monthIndex: number, day: number, min?: string, max?: string, selectableDates?: ReadonlySet<string>): boolean {
  if (isDayOutOfRange(year, monthIndex, day, min, max)) return true;
  if (!selectableDates) return false;
  const iso = `${pad(year, 4)}-${pad(monthIndex + 1)}-${pad(day)}`;
  return !selectableDates.has(iso);
}

export interface CalendarCell {
  year: number;
  monthIndex: number;
  day: number;
  inMonth: boolean;
}

/** 6 semanas (42 células) começando no domingo, com os dias vizinhos do mês anterior/seguinte. */
export function getCalendarCells(viewYear: number, viewMonthIndex: number): CalendarCell[] {
  const firstWeekday = new Date(viewYear, viewMonthIndex, 1).getDay();
  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(viewYear, viewMonthIndex, i - firstWeekday + 1);
    cells.push({ year: d.getFullYear(), monthIndex: d.getMonth(), day: d.getDate(), inMonth: d.getMonth() === viewMonthIndex });
  }
  return cells;
}

/** Anos do seletor do calendário, do mais novo pro mais antigo: limitado por `min`/`max` quando existem, senão -30/+5 anos. */
export function getYearOptions(viewYear: number, min?: string, max?: string, today = new Date()): number[] {
  const current = today.getFullYear();
  const from = Math.max(MIN_YEAR, min ? Number(min.slice(0, 4)) : current - 30);
  const to = Math.min(MAX_YEAR, max ? Number(max.slice(0, 4)) : current + 5);
  const years: number[] = [];
  for (let y = to; y >= from; y -= 1) years.push(y);
  if (!years.includes(viewYear)) years.push(viewYear);
  return years.sort((a, b) => b - a);
}

export const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;
export const MONTH_LABELS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"] as const;

export const DEFAULT_ERROR_MESSAGES: Record<DateTimeInputError | "incomplete", string> = {
  date: "Essa data não existe.",
  time: "Hora inválida (use 00:00 a 23:59).",
  min: "Data antes do permitido.",
  max: "Data depois do permitido.",
  incomplete: "Complete a data e a hora.",
};
