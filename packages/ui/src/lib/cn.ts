/** Tiny classNames joiner — no dependency, falsy values dropped. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export type Tone = "positive" | "negative" | "neutral" | "warning" | "accent";

export const TONE_TEXT: Record<Tone, string> = {
  positive: "text-positive",
  negative: "text-negative",
  neutral: "text-muted-foreground",
  warning: "text-warning",
  accent: "text-accent",
};

export const TONE_BADGE: Record<Tone, string> = {
  positive: "bg-positive-muted text-positive",
  negative: "bg-negative-muted text-negative",
  neutral: "bg-neutral-muted text-muted-foreground",
  warning: "bg-warning-muted text-warning",
  accent: "bg-accent-muted text-accent",
};
