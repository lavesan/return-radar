import { useMemo, useState } from "react";
import { cn } from "../lib/cn";
import { Input } from "../Input/Input";
import { Select } from "../Select/Select";
import {
  MONTH_LABELS,
  WEEKDAY_LABELS,
  getCalendarCells,
  getYearOptions,
  isDayDisabled,
  splitDateTimeValue,
} from "./date-time.helpers";

export interface DateCalendarProps {
  /** Valor local atual ("YYYY-MM-DDTHH:mm" ou "YYYY-MM-DD"); "" = nada escolhido. */
  value: string;
  withTime: boolean;
  min?: string;
  max?: string;
  /** Se informado, só estes dias (`YYYY-MM-DD`) ficam clicáveis — os demais aparecem desabilitados,
   * mesmo dentro de `min`/`max`. */
  selectableDates?: readonly string[];
  onPickDay: (isoDate: string) => void;
  onTimeChange: (time: string) => void;
  onNow: () => void;
  onClear: () => void;
  onDone: () => void;
}

const two = (n: number) => String(n).padStart(2, "0");
const navButton =
  "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40";

/** O painel do calendário do `DateTimePicker` (mês/ano com seletores, grade de dias, hora e atalhos). Interno: use o `DateTimePicker`. */
export function DateCalendar({ value, withTime, min, max, selectableDates, onPickDay, onTimeChange, onNow, onClear, onDone }: DateCalendarProps) {
  const selectableSet = useMemo(() => (selectableDates ? new Set(selectableDates) : undefined), [selectableDates]);
  const { date, time } = splitDateTimeValue(value);
  const selected = /^\d{4}-\d{2}-\d{2}$/.test(date) ? { y: Number(date.slice(0, 4)), m: Number(date.slice(5, 7)) - 1, d: Number(date.slice(8, 10)) } : null;
  const today = new Date();
  const [view, setView] = useState(() => ({ year: selected?.y ?? today.getFullYear(), month: selected?.m ?? today.getMonth() }));
  const [hour, minute] = time.split(":") as [string | undefined, string | undefined];
  const [hourDraft, setHourDraft] = useState(hour ?? "");
  const [minuteDraft, setMinuteDraft] = useState(minute ?? "");
  const [syncedTime, setSyncedTime] = useState(time);
  // O valor mudou por fora (atalho "Now", data digitada): os campos de hora acompanham. Ajuste na hora do render, sem efeito.
  if (time !== syncedTime) {
    setSyncedTime(time);
    setHourDraft(hour ?? "");
    setMinuteDraft(minute ?? "");
  }

  const cells = getCalendarCells(view.year, view.month);
  const years = getYearOptions(view.year, min, max);
  const shift = (delta: number) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const commitTime = (h: string, m: string) => {
    if (h.length === 2 && m.length === 2 && Number(h) <= 23 && Number(m) <= 59) onTimeChange(`${h}:${m}`);
  };

  return (
    <div className="w-[17.5rem] max-w-full p-3" data-testid="datetime-calendar">
      <div className="mb-2 flex items-center justify-between gap-1">
        <button type="button" aria-label="Previous month" className={navButton} onClick={() => shift(-1)}>
          ‹
        </button>
        <div className="flex items-center gap-1">
          {/* O Select do app (redesign 22/10/2026), não o <select> nativo — a lista abre por cima do calendário, dentro da
              tela, e o Escape fecha só ela. */}
          <Select
            ariaLabel="Month"
            size="sm"
            value={String(view.month)}
            onChange={(m) => setView((v) => ({ ...v, month: Number(m) }))}
            options={MONTH_LABELS.map((label, index) => ({ value: String(index), label }))}
          />
          <Select
            ariaLabel="Year"
            size="sm"
            value={String(view.year)}
            onChange={(y) => setView((v) => ({ ...v, year: Number(y) }))}
            options={years.map((year) => ({ value: String(year), label: String(year) }))}
          />
        </div>
        <button type="button" aria-label="Next month" className={navButton} onClick={() => shift(1)}>
          ›
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-0.5">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className="py-1 text-center text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5" role="grid" aria-label="Days of the month">
        {cells.map((cell) => {
          const iso = `${String(cell.year).padStart(4, "0")}-${two(cell.monthIndex + 1)}-${two(cell.day)}`;
          const isSelected = selected !== null && selected.y === cell.year && selected.m === cell.monthIndex && selected.d === cell.day;
          const isToday = today.getFullYear() === cell.year && today.getMonth() === cell.monthIndex && today.getDate() === cell.day;
          const disabled = isDayDisabled(cell.year, cell.monthIndex, cell.day, min, max, selectableSet);
          return (
            <button
              key={iso}
              type="button"
              role="gridcell"
              disabled={disabled}
              aria-selected={isSelected}
              aria-label={`${MONTH_LABELS[cell.monthIndex]} ${cell.day}, ${cell.year}`}
              data-date={iso}
              onClick={() => onPickDay(iso)}
              className={cn(
                "inline-flex h-8 w-full items-center justify-center rounded-md text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                cell.inMonth ? "text-foreground" : "text-muted-foreground",
                isSelected ? "bg-accent font-semibold text-background" : "hover:bg-accent-muted",
                isToday && !isSelected && "outline outline-1 -outline-offset-1 outline-accent",
                disabled && "cursor-not-allowed opacity-40 hover:bg-transparent",
              )}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      {withTime && (
        <div className="mt-2 flex items-center gap-1.5 border-t border-border pt-2 text-[11px] text-muted-foreground">
          <span>Time</span>
          <Input
            size="sm"
            className="w-11 text-center"
            inputMode="numeric"
            maxLength={2}
            aria-label="Time"
            placeholder="HH"
            value={hourDraft}
            onChange={(e) => {
              const next = e.target.value.replace(/\D/g, "").slice(0, 2);
              setHourDraft(next);
              commitTime(next, minuteDraft);
            }}
            invalid={hourDraft.length === 2 && Number(hourDraft) > 23}
          />
          <span>:</span>
          <Input
            size="sm"
            className="w-11 text-center"
            inputMode="numeric"
            maxLength={2}
            aria-label="Minuto"
            placeholder="mm"
            value={minuteDraft}
            onChange={(e) => {
              const next = e.target.value.replace(/\D/g, "").slice(0, 2);
              setMinuteDraft(next);
              commitTime(hourDraft, next);
            }}
            invalid={minuteDraft.length === 2 && Number(minuteDraft) > 59}
          />
        </div>
      )}

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-2">
        <div className="flex gap-1.5">
          <button type="button" onClick={onNow} className="rounded-md px-2 py-1 text-[11px] text-accent hover:bg-accent-muted">
            {withTime ? "Now" : "Today"}
          </button>
          <button type="button" onClick={onClear} className="rounded-md px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground">
            Clear
          </button>
        </div>
        <button type="button" onClick={onDone} className="rounded-md border border-accent bg-accent-muted px-3 py-1 text-[11px] font-medium text-foreground">
          OK
        </button>
      </div>
    </div>
  );
}
