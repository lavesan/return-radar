import type { ReactNode } from "react";
import { cn, TONE_BADGE, type Tone } from "../lib/cn";

export interface BadgeProps {
  tone?: Tone;
  size?: "sm" | "md";
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = "neutral", size = "md", icon, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium",
        size === "sm" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-0.5 text-xs",
        TONE_BADGE[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
