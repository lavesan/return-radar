import * as Popover from "@radix-ui/react-popover";
import { CalendarDays } from "lucide-react";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { cn } from "../lib/cn";
import { Input } from "../Input/Input";
import { DateCalendar } from "./DateCalendar";
import {
  DEFAULT_ERROR_MESSAGES,
  dateToValue,
  formatDateTimeValue,
  joinDateTimeValue,
  maskDateTimeInput,
  parseDateTimeInput,
  splitDateTimeValue,
  type DateTimeInputError,
  type DateTimeInputState,
} from "./date-time.helpers";

export type { DateTimeInputState, DateTimeInputError };

export interface DateTimePickerProps {
  /** Valor local: "YYYY-MM-DDTHH:mm" (ou "YYYY-MM-DD" com `withTime={false}`). "" = vazio. */
  value: string;
  /**
   * Chamado a cada mudança. `value` só vem preenchido quando `state === "valid"` (data REAL, dentro de `min`/`max`); em qualquer outro
   * estado (`empty`, `incomplete`, `invalid`) vem "". Quem usa o campo precisa olhar o `state`: "vazio" pode significar "agora", mas
   * "incompleto" e "inválido" nunca devem ser tratados como vazio — bloqueie o envio.
   */
  onChange: (value: string, state: DateTimeInputState) => void;
  withTime?: boolean;
  /** Limites no mesmo formato de `value` (a hora é opcional). Dias fora do intervalo ficam desabilitados no calendário. */
  min?: string;
  max?: string;
  /** Se informado, só estes dias (`YYYY-MM-DD`) ficam clicáveis no calendário — os demais aparecem
   * desabilitados, mesmo dentro de `min`/`max` (ex.: só os dias que têm algum dado de verdade). */
  selectableDates?: readonly string[];
  disabled?: boolean;
  id?: string;
  name?: string;
  className?: string;
  placeholder?: string;
  size?: "sm" | "md";
  "aria-label"?: string;
  "data-testid"?: string;
  /** Troca o texto de cada erro (ex.: `max: "A data está no futuro."`). */
  errorMessages?: Partial<Record<DateTimeInputError | "incomplete", string>>;
}

/**
 * Data e hora: um campo que se DIGITA (máscara `DD/MM/AAAA HH:mm`, só os dígitos importam, apagar funciona como em qualquer campo) e um
 * calendário opcional (botão do calendário) com seletores de mês e ano, hora, "Agora" e "Limpar". Só aceita data que EXISTE — 31/02 e
 * 29/02 de ano comum são recusados com mensagem, nunca "corrigidos". O calendário só abre pelo botão: digitar nunca é atrapalhado por
 * um painel na frente. Use este componente em TODO campo de data/hora; nunca `<input type="datetime-local">`.
 */
export function DateTimePicker({
  value,
  onChange,
  withTime = true,
  min,
  max,
  selectableDates,
  disabled = false,
  id,
  name,
  className,
  placeholder,
  size = "md",
  "aria-label": ariaLabel,
  "data-testid": testId,
  errorMessages,
}: DateTimePickerProps) {
  const reactId = useId();
  const errorId = `${reactId}-error`;
  const [draft, setDraft] = useState(() => formatDateTimeValue(value, withTime));
  const [touched, setTouched] = useState(false);
  const [open, setOpen] = useState(false);
  const lastEmitted = useRef(value);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Valor trocado POR FORA (ex.: o pai limpou o formulário): o texto acompanha. O que este campo mesmo emitiu não reescreve o texto
  // (senão digitar "15/03" seria "corrigido" no meio da digitação).
  useEffect(() => {
    if (value !== lastEmitted.current) {
      lastEmitted.current = value;
      setDraft(formatDateTimeValue(value, withTime));
    }
  }, [value, withTime]);

  // Fecha ao clicar/tocar FORA, em qualquer lugar onde o campo for usado: o ouvinte fica na fase de CAPTURA do documento, então um
  // `stopPropagation` de um modal ou de qualquer ancestral nunca o impede (foi o bug da análise da IA). Clicar no campo ou no botão do
  // calendário não conta como fora (o botão alterna sozinho); clicar no próprio campo (pra digitar) fecha o painel.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (contentRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      // A lista do Mês/Ano (Select do app) abre num portal fora do calendário — escolher nela não é clicar fora.
      if (target instanceof Element && target.closest("[data-ds-select-list]")) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open]);

  const parsed = parseDateTimeInput(draft, { withTime, min, max });
  const messages = { ...DEFAULT_ERROR_MESSAGES, ...errorMessages };
  const error = parsed.state === "invalid" ? messages[parsed.error ?? "date"] : parsed.state === "incomplete" && touched ? messages.incomplete : null;

  const emit = (nextDraft: string) => {
    const next = parseDateTimeInput(nextDraft, { withTime, min, max });
    lastEmitted.current = next.value;
    onChange(next.value, next.state);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const masked = maskDateTimeInput(event.target.value, withTime);
    setDraft(masked);
    emit(masked);
  };

  const setValue = (next: string) => {
    const text = formatDateTimeValue(next, withTime);
    setDraft(text);
    emit(text);
  };

  const nowClamped = () => {
    const now = dateToValue(new Date(), withTime);
    return max && now > (withTime && max.length === 10 ? `${max}T23:59` : max) ? max : now;
  };

  const { date: pickedDate, time: pickedTime } = splitDateTimeValue(parsed.state === "valid" ? parsed.value : "");

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <Popover.Root open={open} onOpenChange={setOpen}>
        {name ? <input type="hidden" name={name} value={parsed.value} readOnly /> : null}
        <Popover.Anchor asChild>
          <div className="relative">
            <Input
              id={id}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              size={size}
              disabled={disabled}
              placeholder={placeholder ?? (withTime ? "DD/MM/AAAA HH:mm" : "DD/MM/AAAA")}
              aria-label={ariaLabel ?? (withTime ? "Data e hora" : "Data")}
              aria-describedby={error ? errorId : undefined}
              invalid={parsed.state === "invalid" || (parsed.state === "incomplete" && touched)}
              value={draft}
              data-testid={testId}
              className="pr-9"
              onChange={handleChange}
              onBlur={() => setTouched(true)}
            />
            <Popover.Trigger asChild>
              <button
                ref={triggerRef}
                type="button"
                tabIndex={-1}
                disabled={disabled}
                aria-label="Abrir calendário"
                className="absolute right-1.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground disabled:cursor-not-allowed"
              >
                <CalendarDays size={14} aria-hidden />
              </button>
            </Popover.Trigger>
          </div>
        </Popover.Anchor>
        <Popover.Portal>
          <Popover.Content
            ref={contentRef}
            align="start"
            sideOffset={4}
            collisionPadding={8}
            avoidCollisions
            sticky="always"
            // SEMPRE dentro da tela (esquerda, direita, cima, baixo, celular): vira pro lado que tem espaço, desliza pra dentro e, se nem
            // assim couber, encolhe até o espaço disponível e rola por dentro em vez de vazar.
            className="z-[80] max-h-[var(--radix-popover-content-available-height)] max-w-[var(--radix-popover-content-available-width)] overflow-y-auto rounded-lg border border-border bg-surface-elevated text-foreground shadow-[var(--shadow-pop)]"
          >
            <DateCalendar
              value={parsed.state === "valid" ? parsed.value : ""}
              withTime={withTime}
              min={min}
              max={max}
              selectableDates={selectableDates}
              onPickDay={(iso) => {
                if (!withTime) {
                  setValue(iso);
                  setOpen(false);
                  return;
                }
                // Escolheu o dia: a hora que já existe fica; sem hora ainda, entra a de agora (visível no campo, dá pra ajustar).
                const time = pickedTime || dateToValue(new Date(), true).slice(11);
                setValue(joinDateTimeValue(iso, time, true));
              }}
              onTimeChange={(time) => setValue(joinDateTimeValue(pickedDate || dateToValue(new Date(), false), time, withTime))}
              onNow={() => setValue(nowClamped())}
              onClear={() => {
                setDraft("");
                emit("");
                setOpen(false);
              }}
              onDone={() => setOpen(false)}
            />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {error && (
        <p id={errorId} role="alert" className="text-[11px] text-negative" data-testid={testId ? `${testId}-error` : undefined}>
          {error}
        </p>
      )}
    </div>
  );
}
