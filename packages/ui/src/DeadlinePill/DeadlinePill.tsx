import { formatDaysLeft, remainingFraction, urgencyOf, type Urgency } from "@repo/shared";
import { cn } from "../lib/cn";

export interface DeadlinePillProps {
  /** Days until the last return day (0 = today, negative = expired, `null` = no deadline known). */
  daysLeft: number | null;
  /** Length of the return window in days — drives the progress arc. Omit for an empty arc. */
  windowDays?: number | null;
  size?: "sm" | "md";
  className?: string;
}

const TONE: Record<Urgency, string> = {
  ok: "bg-positive-muted text-positive",
  soon: "bg-warning-muted text-warning",
  urgent: "bg-negative-muted text-negative",
  expired: "bg-neutral-muted text-muted-foreground",
  unknown: "bg-neutral-muted text-muted-foreground",
};

const RADIUS = 8;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function deadlineAriaLabel(daysLeft: number | null): string {
  if (daysLeft === null) return "Unknown deadline";
  if (daysLeft < 0) return "Deadline passed";
  if (daysLeft === 0) return "Last day to return";
  return `${daysLeft} ${daysLeft === 1 ? "day left" : "days left"}`;
}

/**
 * The product's signature element: a pill with a thin progress arc and the days left in mono.
 * Tone comes only from semantic tokens (positive → warning → negative → neutral); color is never the only signal —
 * the label always says `12d` / `Hoje` / `Expired`.
 */
export function DeadlinePill({ daysLeft, windowDays = null, size = "md", className }: DeadlinePillProps) {
  const urgency = urgencyOf(daysLeft);
  const fraction = remainingFraction(daysLeft, windowDays);
  return (
    <span
      role="img"
      aria-label={deadlineAriaLabel(daysLeft)}
      data-urgency={urgency}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full pl-1.5 font-mono font-medium tabular-nums",
        size === "sm" ? "h-6 pr-2 text-xs" : "h-8 min-w-[5.25rem] pr-3 text-[13px]",
        TONE[urgency],
        className,
      )}
    >
      <svg width={size === "sm" ? 16 : 22} height={size === "sm" ? 16 : 22} viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r={RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
        <circle
          cx="11"
          cy="11"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={`${CIRCUMFERENCE * fraction} ${CIRCUMFERENCE}`}
          transform="rotate(-90 11 11)"
        />
      </svg>
      <span aria-hidden="true">{formatDaysLeft(daysLeft)}</span>
    </span>
  );
}
