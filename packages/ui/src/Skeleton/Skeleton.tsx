import { cn } from "../lib/cn";

/** Bloco cinza com um brilho passando (mockup 10, "Carregando") — no lugar da tela vazia. */
export const SHIMMER =
  "animate-[ds-shimmer_1.4s_ease-in-out_infinite] rounded bg-[linear-gradient(90deg,var(--color-neutral-muted)_25%,var(--color-surface)_50%,var(--color-neutral-muted)_75%)] bg-[length:200%_100%]";

export interface SkeletonProps {
  className?: string;
  /** Convenience: render N stacked lines. */
  lines?: number;
}

export function Skeleton({ className, lines }: SkeletonProps) {
  if (lines && lines > 1) {
    return (
      <div className="flex flex-col gap-2" aria-hidden>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn("h-3", SHIMMER, i === lines - 1 ? "w-2/3" : "w-full", className)}
          />
        ))}
      </div>
    );
  }
  return <div className={cn(SHIMMER, className)} aria-hidden />;
}

export function SkeletonCard({
  className,
  label = "Carregando",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] border border-border bg-surface-elevated p-4",
        className,
      )}
      role="status"
      aria-label={label}
    >
      <Skeleton className="h-4 w-1/3" />
      <div className="mt-3">
        <Skeleton lines={3} />
      </div>
    </div>
  );
}

/** Cartão de indicador carregando (o formato do `StatTile variant="kpi"`): ícone, rótulo, número e as barrinhas. */
export function SkeletonStatTile({
  className,
  label = "Carregando",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-[var(--radius-card)] border border-border bg-surface-elevated px-4 py-3.5 shadow-[var(--shadow-card)]",
        className,
      )}
      role="status"
      aria-label={label}
      data-testid="skeleton-stat-tile"
    >
      <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
      <div className="flex flex-1 flex-col gap-2 pt-0.5">
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-2.5 w-1/2" />
      </div>
    </div>
  );
}

/** Linhas de tabela/lista carregando: um avatar redondo e algumas colunas por linha. */
export function SkeletonRows({
  rows = 6,
  className,
  label = "Carregando",
}: {
  rows?: number;
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={cn("flex flex-col", className)}
      role="status"
      aria-label={label}
      data-testid="skeleton-rows"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 border-b border-border/60 px-3 py-3 last:border-b-0"
        >
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-2.5 w-16" />
          </div>
          <Skeleton className="hidden h-5 w-14 rounded-full sm:block" />
          <Skeleton className="hidden h-3 w-20 md:block" />
          <Skeleton className="h-3 w-12" />
          <Skeleton className="hidden h-6 w-20 lg:block" />
        </div>
      ))}
    </div>
  );
}
