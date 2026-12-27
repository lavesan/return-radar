import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Tooltip } from "../Tooltip/Tooltip";

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  /** Tooltip text + accessible name (they must match). Keep to ~4 words. */
  label: string;
  icon: ReactNode;
  size?: "2xs" | "xs" | "sm" | "md" | "lg";
  variant?: "surface" | "ghost";
  /** `circle` = redondo (botões de decisão, "IA", "i"). */
  shape?: "rounded" | "circle";
  /** Botão liga/desliga: marca `aria-pressed` e pinta borda + fundo no tom `pressedTone` quando `true`. Omitido = botão comum. */
  pressed?: boolean;
  pressedTone?: "accent" | "positive" | "negative";
  /** Texto MAIS LONGO do balão, quando o `label` (nome acessível, curto) não explica o bastante. Padrão: o próprio `label`. */
  tooltip?: ReactNode;
  /** Balão largo com quebra de linha (textos de várias frases). */
  tooltipWide?: boolean;
  /** Balão de painel (uma tabelinha), ainda maior que `tooltipWide`. */
  tooltipPanel?: boolean;
  tooltipSide?: "top" | "bottom" | "left" | "right";
}

const PRESSED: Record<NonNullable<IconButtonProps["pressedTone"]>, string> = {
  accent: "border-accent bg-accent-muted text-foreground",
  positive: "border-positive bg-positive-muted text-positive",
  negative: "border-negative bg-negative-muted text-negative",
};

const SIZE: Record<NonNullable<IconButtonProps["size"]>, string> = {
  "2xs": "h-4 w-4",
  xs: "h-6 w-6",
  sm: "h-7 w-7",
  md: "h-8 w-8",
  lg: "h-9 w-9",
};

/**
 * The single icon-only button for the whole app: consistent hit area, focus
 * ring, disabled treatment, and a real (styled, keyboard-visible) tooltip that
 * doubles as the accessible name. Never ship a bare `<button>` with just an
 * icon — use this.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, size = "md", variant = "surface", shape = "rounded", pressed, pressedTone = "accent", tooltip, tooltipWide, tooltipPanel, tooltipSide = "bottom", className, ...rest },
  ref,
) {
  return (
    <Tooltip label={tooltip ?? label} side={tooltipSide} wide={tooltipWide} panel={tooltipPanel}>
      <button
        ref={ref}
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        className={cn(
          "inline-flex shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-60",
          shape === "circle" ? "rounded-full" : "rounded-md",
          SIZE[size],
          pressed !== undefined && "border",
          pressed ? PRESSED[pressedTone] : pressed === false && "border-border",
          pressed === undefined && variant === "surface" && "border border-border bg-surface hover:bg-surface-elevated",
          className,
        )}
        {...rest}
      >
        {icon}
      </button>
    </Tooltip>
  );
});
