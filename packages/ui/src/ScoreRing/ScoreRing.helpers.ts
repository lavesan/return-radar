export type ScoreRingTone = "positive" | "accent" | "warning" | "negative";

/** Tom do anel pela fração da nota: ≥ 80% verde, ≥ 60% azul, ≥ 40% âmbar, abaixo vermelho. */
export function scoreRingTone(value: number, max: number): ScoreRingTone {
  const f = max > 0 ? value / max : 0;
  if (f >= 0.8) return "positive";
  if (f >= 0.6) return "accent";
  if (f >= 0.4) return "warning";
  return "negative";
}

/** Quanto do anel pintar (0–1), sempre dentro dos limites. */
export function scoreRingFraction(value: number, max: number): number {
  if (!(max > 0) || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value / max));
}
