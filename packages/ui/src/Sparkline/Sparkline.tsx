import { cn } from "../lib/cn";
import { linePath, trendTone } from "./Sparkline.helpers";

export interface SparklineProps {
  values: readonly number[];
  /** `auto` = verde se subiu, vermelho se caiu (do primeiro pro último ponto). */
  tone?: "auto" | "positive" | "negative" | "accent" | "warning" | "neutral";
  width?: number;
  height?: number;
  /** Área sombreada sob a linha. */
  fill?: boolean;
  /** `bars`: barrinhas verticais (contagens por dia nos cartões de indicador) em vez da linha; a última fica cheia. */
  kind?: "line" | "bars";
  ariaLabel?: string;
  className?: string;
}

const STROKE = {
  positive: "stroke-positive",
  negative: "stroke-negative",
  accent: "stroke-accent",
  warning: "stroke-warning",
  neutral: "stroke-muted-foreground",
} as const;
const BAR = {
  positive: "fill-positive",
  negative: "fill-negative",
  accent: "fill-accent",
  warning: "fill-warning",
  neutral: "fill-muted-foreground",
} as const;
const FILL = {
  positive: "fill-positive/15",
  negative: "fill-negative/15",
  accent: "fill-accent/15",
  warning: "fill-warning/15",
  neutral: "fill-muted-foreground/10",
} as const;

/** Mini-curva de linha (redesign 22/10/2026): evolução de uma série num espaço pequeno (patrimônio da conta na linha do
 * placar). Sem eixos — só a forma. Menos de 2 pontos = nada desenhado. */
export function Sparkline({ values, tone = "auto", width = 96, height = 28, fill = true, kind = "line", ariaLabel, className }: SparklineProps) {
  const resolved = tone === "auto" ? trendTone(values) : tone;
  if (kind === "bars") {
    if (values.length === 0) return null;
    const max = Math.max(1, ...values);
    const step = width / values.length;
    const bw = Math.max(1.5, step * 0.62);
    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        aria-hidden={ariaLabel ? undefined : true}
        data-tone={resolved}
        data-kind="bars"
        className={cn("shrink-0", className)}
      >
        {values.map((v, i) => {
          const h = Math.max(1.5, (Math.max(0, v) / max) * height);
          return <rect key={i} x={i * step + (step - bw) / 2} y={height - h} width={bw} height={h} rx={1} className={BAR[resolved]} opacity={i === values.length - 1 ? 1 : 0.35 + (0.5 * i) / values.length} />;
        })}
      </svg>
    );
  }
  const d = linePath(values, width, height);
  if (!d) return null;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      data-tone={resolved}
      className={cn("shrink-0 overflow-visible", className)}
    >
      {fill && <path d={`${d} L${width} ${height} L0 ${height} Z`} className={cn("stroke-none", FILL[resolved])} />}
      <path d={d} className={cn("fill-none", STROKE[resolved])} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
