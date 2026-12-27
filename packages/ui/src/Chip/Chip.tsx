import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-pressed" | "aria-selected"> {
  /** Marcado (filtro ligado, aba ativa, motivo escolhido). Vira `aria-pressed` — ou `aria-selected` quando `role="tab"`. */
  selected?: boolean;
  /** Cor da borda/fundo quando marcado. `warning` = destaque de atenção (ex.: filtro "★"). */
  tone?: "accent" | "warning";
  size?: "xs" | "sm" | "md";
  /** `pill` = ovalado (filtros, motivos); `rounded` = cantos suaves (abas, opções de configuração). */
  shape?: "pill" | "rounded";
  icon?: ReactNode;
}

const SIZE = { xs: "px-2 py-0.5 text-[10px]", sm: "px-2.5 py-1 text-[11px]", md: "min-h-8 px-2.5 py-1.5 text-xs" } as const;
const ON = { accent: "border-accent bg-accent-muted text-foreground", warning: "border-warning bg-warning-muted text-warning" } as const;

/**
 * Botão de marcar/desmarcar em forma de "pílula": filtros, abas, motivos rápidos, opções de uma lista curta. Para escolha
 * ÚNICA entre poucas opções lado a lado prefira `SegmentedControl`; o `Chip` serve quando cada um liga/desliga sozinho ou
 * precisa de `data-testid`/`role="tab"` próprio.
 */
export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  { selected = false, tone = "accent", size = "sm", shape = "pill", icon, className, children, role, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      role={role}
      {...(role === "tab" ? { "aria-selected": selected } : { "aria-pressed": selected })}
      className={cn(
        "inline-flex shrink-0 items-center gap-1 border font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:opacity-50",
        shape === "pill" ? "rounded-full" : "rounded-md",
        SIZE[size],
        selected ? ON[tone] : "border-border bg-surface text-muted-foreground hover:text-foreground",
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
});
