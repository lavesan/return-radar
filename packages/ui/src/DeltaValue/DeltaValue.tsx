import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "../lib/cn";

export interface DeltaValueProps {
  /** Percentage value, e.g. 17.28 or -15.84. `null` renders an em dash. */
  value: number | null | undefined;
  digits?: number;
  size?: "sm" | "md" | "lg";
  /** Show the +/- sign as text (default true — never rely on colour alone). */
  showSign?: boolean;
  className?: string;
}

const SIZES = {
  sm: "text-xs gap-0.5",
  md: "text-sm gap-1",
  lg: "text-lg gap-1 font-semibold",
} as const;

export function DeltaValue({
  value,
  digits = 2,
  size = "md",
  showSign = true,
  className,
}: DeltaValueProps) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return <span className={cn("tabular-nums text-muted-foreground", SIZES[size], className)}>—</span>;
  }
  const direction = value > 0 ? "up" : value < 0 ? "down" : "flat";
  const tone =
    direction === "up" ? "text-positive" : direction === "down" ? "text-negative" : "text-muted-foreground";
  const Icon = direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : ArrowRight;
  const sign = showSign && value > 0 ? "+" : "";
  const fmt = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  const body = fmt.format(value);
  const spoken = fmt.format(Math.abs(value));

  return (
    <span
      className={cn("inline-flex items-center tabular-nums", tone, SIZES[size], className)}
      aria-label={`${direction === "up" ? "alta de" : direction === "down" ? "queda de" : "variação de"} ${spoken} por cento`}
    >
      <Icon size={size === "lg" ? 16 : 12} aria-hidden />
      {sign}
      {body}%
    </span>
  );
}
