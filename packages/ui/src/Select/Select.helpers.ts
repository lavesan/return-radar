/** Próxima opção ativa pela tecla (setas, Home/End, PageUp/PageDown), presa às bordas; `null` se a tecla não navega. */
export function nextIndex(key: string, active: number, count: number): number | null {
  if (count === 0) return null;
  const clamp = (i: number) => Math.min(count - 1, Math.max(0, i));
  switch (key) {
    case "ArrowDown":
      return clamp(active + 1);
    case "ArrowUp":
      return clamp(active - 1);
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "PageDown":
      return clamp(active + 8);
    case "PageUp":
      return clamp(active - 8);
    default:
      return null;
  }
}

/**
 * Digitar com a lista aberta pula pra opção que começa com o texto (sem diferença de maiúscula/acento). Uma letra só
 * repetida percorre as opções com aquela inicial, a partir da seguinte à ativa — como num `<select>` nativo.
 */
export function typeaheadIndex(labels: readonly string[], typed: string, active: number): number | null {
  const norm = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase();
  const query = norm(typed);
  if (!query) return null;
  const single = query.split("").every((c) => c === query[0]);
  const needle = single ? query[0]! : query;
  const start = single ? active + 1 : active;
  for (let k = 0; k < labels.length; k++) {
    const i = (start + k) % labels.length;
    if (norm(labels[i]!).startsWith(needle)) return i;
  }
  return null;
}
