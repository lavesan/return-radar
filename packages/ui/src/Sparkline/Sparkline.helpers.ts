/** Regras puras dos mini-gráficos de linha (`Sparkline`, `EquityChart`): valores → caminho SVG. */

/** Escala linear de `[min, max]` pra `[0, size]` invertida no eixo Y (maior valor em cima). Faixa nula = meio. */
export function scaleY(value: number, min: number, max: number, height: number, pad = 2): number {
  if (max === min) return height / 2;
  return pad + (1 - (value - min) / (max - min)) * (height - pad * 2);
}

/** Caminho SVG (`M x y L x y …`) dos valores distribuídos igualmente na largura. Menos de 2 pontos = "". */
export function linePath(values: readonly number[], width: number, height: number, bounds?: { min: number; max: number }): string {
  if (values.length < 2) return "";
  const min = bounds?.min ?? Math.min(...values);
  const max = bounds?.max ?? Math.max(...values);
  const step = width / (values.length - 1);
  return values.map((v, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(2)} ${scaleY(v, min, max, height).toFixed(2)}`).join(" ");
}

/** Tom da linha: subiu do primeiro pro último = positivo, caiu = negativo, igual = neutro. */
export function trendTone(values: readonly number[]): "positive" | "negative" | "neutral" {
  if (values.length < 2) return "neutral";
  const d = values[values.length - 1]! - values[0]!;
  return d > 0 ? "positive" : d < 0 ? "negative" : "neutral";
}
