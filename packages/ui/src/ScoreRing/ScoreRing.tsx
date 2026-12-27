import { cn } from "../lib/cn";
import { scoreRingFraction, scoreRingTone } from "./ScoreRing.helpers";

export interface ScoreRingProps {
  value: number;
  /** Nota máxima (padrão 10). */
  max?: number;
  /** Diâmetro em px (padrão 32). */
  size?: number;
  /** Texto dentro do anel; padrão = a nota arredondada. */
  display?: string;
  /** Nome acessível (ex.: "Nota de realismo 9 de 10"). */
  ariaLabel?: string;
  className?: string;
}

const STROKE = { positive: "var(--color-positive)", accent: "var(--color-accent)", warning: "var(--color-warning)", negative: "var(--color-negative)" } as const;

/** O "anel de avaliação" do design system (nota 0–10 — nota de realismo das contas, nota do alvo). */
export function ScoreRing({ value, max = 10, size = 32, display, ariaLabel, className }: ScoreRingProps) {
  const tone = scoreRingTone(value, max);
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  const dash = c * scoreRingFraction(value, max);
  return (
    <span
      role="img"
      aria-label={ariaLabel ?? `Nota ${value} de ${max}`}
      data-tone={tone}
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={3} style={{ stroke: "var(--color-border-strong)" }} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          style={{ stroke: STROKE[tone], transition: "stroke-dasharray 400ms ease-out" }}
        />
      </svg>
      <span className="absolute font-mono font-semibold tabular-nums text-foreground" style={{ fontSize: Math.max(9, size * 0.34) }}>
        {display ?? (Number.isFinite(value) ? String(Math.round(value)) : "—")}
      </span>
    </span>
  );
}
