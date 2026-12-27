import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { DeltaValue } from "../DeltaValue/DeltaValue";
import { SHIMMER } from "../Skeleton/Skeleton";

export interface StatTileProps {
  label: ReactNode;
  value: ReactNode;
  /** Optional percentage delta shown under the value. */
  deltaPct?: number | null;
  hint?: ReactNode;
  /** Ícone num quadradinho colorido à esquerda (faixa de indicadores do topo das telas — redesign 22/10/2026). */
  icon?: ReactNode;
  /** Cor do quadradinho do ícone. */
  iconTone?: "accent" | "positive" | "negative" | "warning" | "highlight";
  /** `kpi`: cartão elevado com sombra e número maior, pra faixa de indicadores do topo. */
  variant?: "default" | "kpi";
  /** Algo à direita do número (ex.: barrinhas por dia no cartão de indicador — mockups do redesign). */
  trailing?: ReactNode;
  /**
   * Carregando: o MESMO cartão (mesmo rótulo, mesmas linhas, mesmo tamanho) com brilho no lugar do número, da dica, do
   * ícone e do `trailing` — passe valores de exemplo (ex.: `0`) e a altura fica idêntica à do cartão carregado, sem pulo
   * quando o dado chega (Valdery, 22/10/2026: "o skeleton fica menor do que o card quando carregado").
   */
  loading?: boolean;
  /** Nome acessível do carregamento (`role="status"`). */
  loadingLabel?: string;
  className?: string;
}

/** Texto que ocupa o lugar exato do conteúdo carregado, mas aparece como brilho (o texto fica invisível). */
function Placeholder({
  on,
  block,
  children,
}: {
  on: boolean;
  /** Número: um bloco de no mínimo 3 caracteres (um "0" sozinho viraria um risquinho). */
  block?: boolean;
  children: ReactNode;
}) {
  if (!on) return <>{children}</>;
  return (
    <span
      aria-hidden
      className={cn(
        SHIMMER,
        "select-none text-transparent [box-decoration-break:clone] [&_*]:invisible",
        block && "inline-block min-w-[3ch]",
      )}
    >
      {children}
    </span>
  );
}

const ICON_TONE: Record<NonNullable<StatTileProps["iconTone"]>, string> = {
  accent: "bg-accent-muted text-accent",
  positive: "bg-positive-muted text-positive",
  negative: "bg-negative-muted text-negative",
  warning: "bg-warning-muted text-warning",
  highlight: "bg-highlight-muted text-highlight",
};

export function StatTile({
  label,
  value,
  deltaPct,
  hint,
  icon,
  iconTone = "accent",
  variant = "default",
  trailing,
  loading = false,
  loadingLabel = "Carregando",
  className,
}: StatTileProps) {
  const kpi = variant === "kpi";
  return (
    <div
      {...(loading ? { role: "status", "aria-label": loadingLabel, "aria-busy": true } : {})}
      data-loading={loading || undefined}
      className={cn(
        "rounded-lg border border-border px-3 py-2.5",
        kpi
          ? "flex items-start gap-3 rounded-[var(--radius-card)] bg-surface-elevated px-4 py-3.5 shadow-[var(--shadow-card)] transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-border-strong"
          : "bg-surface",
        className,
      )}
    >
      {icon && (
        <span
          aria-hidden
          className={cn(
            "flex shrink-0 items-center justify-center rounded-xl",
            kpi ? "h-11 w-11" : "h-9 w-9",
            loading ? SHIMMER : ICON_TONE[iconTone],
          )}
        >
          {loading ? null : icon}
        </span>
      )}
      <div className="min-w-0">
        <div
          className={cn(
            "font-medium text-muted-foreground",
            kpi ? "text-xs" : "text-[11px] uppercase tracking-wide",
          )}
        >
          {label}
        </div>
        <div
          className={cn(
            "mt-1 font-semibold tabular-nums text-foreground",
            kpi ? "font-mono text-2xl leading-tight" : "text-lg",
          )}
        >
          <Placeholder on={loading} block>
            {value}
          </Placeholder>
        </div>
        {deltaPct !== undefined && (
          <div className="mt-0.5">
            <Placeholder on={loading}>
              <DeltaValue value={deltaPct} size="sm" />
            </Placeholder>
          </div>
        )}
        {/* No `kpi` a dica é UMA linha (texto inteiro no hover): um nome longo quebrando em 2 linhas mudava a altura do
            cartão entre o carregando e o carregado (Valdery, 22/10/2026, Análises históricas). */}
        {hint && (
          <div
            className={cn("mt-1 text-[11px] text-muted-foreground", kpi && "truncate")}
            title={kpi && typeof hint === "string" ? hint : undefined}
          >
            <Placeholder on={loading}>{hint}</Placeholder>
          </div>
        )}
      </div>
      {trailing && (
        <div className={cn("ml-auto self-end", loading && cn(SHIMMER, "[&>*]:invisible"))}>
          {trailing}
        </div>
      )}
    </div>
  );
}
