import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../lib/cn";
import { nextIndex, typeaheadIndex } from "./Select.helpers";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

export interface SelectProps<T extends string> {
  options: SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  /** `sm` (32px): barras de filtro, alinhado com Chip/SearchInput/abas; `md` (36px): formulários. */
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}

const TRIGGER = {
  sm: "h-8 gap-1.5 pl-2.5 pr-2 text-xs",
  md: "h-9 gap-2 pl-3 pr-2.5 text-sm",
} as const;

/**
 * Escolher UMA opção numa lista — o select do próprio app (Valdery, 22/10/2026: "merecia um select da nossa aplicação
 * [...] pensando também sobre posicionamento, pra não ficar fora da tela, [...] não ficar escondido").
 *
 * - Botão com a opção atual + seta; a lista abre num popover (portal no `<body>`, acima de diálogos) que vira pra cima
 *   quando falta espaço embaixo, desliza pra dentro da tela e, se nem assim couber, encolhe e rola por dentro — o mesmo
 *   Radix Popover do calendário do `DateTimePicker`.
 * - Acessível: `combobox` + `listbox`/`option` com `aria-selected`; setas, Home/End, Enter/Espaço, digitar a inicial
 *   pula pra opção, Escape fecha SÓ a lista (o diálogo por baixo continua aberto — `preventDefault`, regra do `Modal`).
 * - Mesma API de antes (`options`, `value`, `onChange(value)`, `ariaLabel`, `size`).
 *
 * Pra alternar entre poucas opções sempre visíveis use `SegmentedControl`; pra várias marcadas ao mesmo tempo, `Chip`s.
 */
export function Select<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
  disabled = false,
  className,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const [active, setActive] = useState(selectedIndex);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const baseId = useId();
  const optionId = (i: number) => `${baseId}-opt-${i}`;
  const current = options.find((o) => o.value === value);

  // Abriu: a opção ativa começa na escolhida e aparece na lista (rolada até ela).
  useEffect(() => {
    if (open) setActive(selectedIndex);
  }, [open, selectedIndex]);
  useEffect(() => {
    if (!open) return;
    document.getElementById(optionId(active))?.scrollIntoView?.({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active]);

  const choose = (i: number) => {
    const option = options[i];
    if (!option) return;
    setOpen(false);
    if (option.value !== value) onChange(option.value);
  };

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (open || disabled) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
    }
  };

  const onListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const step = nextIndex(e.key, active, options.length);
    if (step != null) {
      e.preventDefault();
      setActive(step);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(active);
      return;
    }
    if (e.key === "Tab") {
      setOpen(false);
      return;
    }
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = Date.now();
      const text = (now - typed.current.at < 700 ? typed.current.text : "") + e.key;
      typed.current = { text, at: now };
      const hit = typeaheadIndex(
        options.map((o) => o.label),
        text,
        active,
      );
      if (hit != null) setActive(hit);
    }
  };

  return (
    <Popover.Root open={open} onOpenChange={(v) => !disabled && setOpen(v)}>
      <Popover.Trigger asChild>
        <button
          type="button"
          role="combobox"
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          aria-expanded={open}
          data-value={value}
          disabled={disabled}
          onKeyDown={onTriggerKeyDown}
          className={cn(
            "inline-flex min-w-0 items-center justify-between rounded-md border bg-surface text-left text-foreground transition-colors",
            "hover:border-border-strong focus-visible:border-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60",
            open ? "border-accent" : "border-border",
            TRIGGER[size],
            className,
          )}
        >
          <span className="min-w-0 truncate">{current?.label ?? ""}</span>
          <ChevronDown
            size={size === "sm" ? 13 : 15}
            aria-hidden
            className={cn(
              "shrink-0 text-muted-foreground transition-transform duration-150",
              open && "rotate-180",
            )}
          />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          // Marca a lista: quem fecha "ao clicar fora" (o calendário do DateTimePicker) não conta clique aqui como fora.
          data-ds-select-list=""
          align="start"
          sideOffset={4}
          collisionPadding={8}
          avoidCollisions
          sticky="always"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            listRef.current?.focus();
          }}
          // Escape fecha só a lista: marca o evento como tratado, e o `Modal` por baixo (que ignora Escape já tratado)
          // continua aberto.
          onEscapeKeyDown={(e) => {
            e.preventDefault();
            setOpen(false);
          }}
          className="z-[80] min-w-[var(--radix-popover-trigger-width)] max-w-[min(24rem,var(--radix-popover-content-available-width))] animate-[ds-rise-in_140ms_ease-out] overflow-hidden rounded-lg border border-border bg-surface-elevated text-foreground shadow-[var(--shadow-pop)]"
        >
          <ul
            ref={listRef}
            role="listbox"
            aria-label={ariaLabel}
            tabIndex={-1}
            aria-activedescendant={optionId(active)}
            onKeyDown={onListKeyDown}
            className="max-h-[min(18rem,calc(var(--radix-popover-content-available-height)-2px))] overflow-y-auto p-1 outline-none"
          >
            {options.map((option, i) => {
              const selected = option.value === value;
              return (
                <li
                  key={option.value}
                  id={optionId(i)}
                  role="option"
                  aria-selected={selected}
                  data-value={option.value}
                  data-active={i === active || undefined}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={cn(
                    "flex cursor-pointer select-none items-center gap-2 rounded-md px-2.5 py-1.5",
                    size === "sm" ? "text-xs" : "text-sm",
                    i === active && "bg-accent-muted",
                    selected ? "font-medium text-accent" : "text-foreground",
                  )}
                >
                  <span className="min-w-0 flex-1 truncate" title={option.label}>
                    {option.label}
                  </span>
                  <Check
                    size={size === "sm" ? 13 : 14}
                    aria-hidden
                    className={cn("shrink-0", selected ? "opacity-100" : "opacity-0")}
                  />
                </li>
              );
            })}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
