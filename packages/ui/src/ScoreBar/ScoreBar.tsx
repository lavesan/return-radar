import { cn } from "../lib/cn";

export interface ScoreBarProps {
  label: string;
  /** 0–`max` (padrão 0–100). */
  value: number;
  /** Topo da escala — ex.: 10 pra uma nota "7,5/10" (Análise da IA, 09/10/2026). Padrão 100. */
  max?: number;
  /** Texto do número à direita — padrão: o valor arredondado. Ex.: `(v) => "7,5/10"`. */
  display?: (value: number) => string;
  /** Optional explanation shown on hover / for screen readers. */
  detail?: string;
  emphasis?: boolean;
  className?: string;
}

/** Cor por fração da escala: ≥ 66% verde, ≥ 45% âmbar, abaixo vermelho — igual pra 0–100 e 0–10. */
function toneFor(pct: number): string {
  if (pct >= 66) return "bg-positive";
  if (pct >= 45) return "bg-warning";
  return "bg-negative";
}

export function ScoreBar({ label, value, max = 100, display, detail, emphasis, className }: ScoreBarProps) {
  const clampedValue = Math.max(0, Math.min(max, value));
  const clamped = Math.round((clampedValue / max) * 100);
  // Sem `display` a escala é inteira (0–100): número e aria arredondados, como sempre foi.
  const ariaNow = display ? clampedValue : Math.round(clampedValue);
  const shown = display ? display(clampedValue) : String(ariaNow);
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <span
          className={cn(
            "text-xs text-muted-foreground",
            emphasis && "font-semibold text-foreground",
          )}
        >
          {label}
        </span>
        <span
          className={cn(
            "text-xs font-semibold tabular-nums text-foreground",
            emphasis && "text-sm",
          )}
        >
          {shown}
        </span>
      </div>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-muted"
        role="progressbar"
        aria-valuenow={ariaNow}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={detail ? `${label}: ${detail}` : label}
      >
        <div
          className={cn("h-full rounded-full transition-all", toneFor(clamped))}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
