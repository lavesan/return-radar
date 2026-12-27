import { useEffect, useState } from "react";
import { cn } from "../lib/cn";

export interface LoadingProps {
  /** `sm` (16px) cabe dentro de botão/linha; `md` (32px, padrão) é o do meio de um bloco; `lg` (48px) pra tela inteira. */
  size?: "sm" | "md" | "lg";
  /** Texto curto abaixo do spinner (ex.: "Carregando save points…"). Também vira o nome acessível. */
  label?: string;
  /** `block` (padrão): ocupa a largura do bloco e centraliza (horizontal e vertical) com uma altura mínima, pra ficar no
   * meio do espaço que o conteúdo vai ocupar. `inline`: só o ícone (e o texto, se tiver) na linha, pra sentinel de
   * infinite scroll, item de lista, dentro de botão. */
  fill?: "block" | "inline";
  /** Só aparece se o carregamento passar disto (padrão 150ms) — resposta rápida não pisca um spinner na tela. `0` = na hora. */
  delayMs?: number;
  className?: string;
}

const SPINNER_SIZE = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-[3px]",
  lg: "h-12 w-12 border-4",
} as const;

const BLOCK_MIN_HEIGHT = { sm: "min-h-12", md: "min-h-32", lg: "min-h-48" } as const;

/**
 * O indicador de carregamento do app inteiro (Valdery, 06/10/2026: "um loading bonitinho girando sem parar até
 * terminar, centralizado no bloco onde ele estiver"). Todo lugar que espera uma chamada de API usa isto — nunca um
 * "Carregando…" solto nem um bloco vazio. Placeholder com a forma do conteúdo (lista, cartão) continua sendo o
 * `Skeleton`; aqui é o spinner.
 *
 * Acessível: `role="status"` + `aria-live="polite"` + `aria-label` (o `label`, ou "Carregando"). Com
 * `prefers-reduced-motion` o giro vira um pulso suave. Cores pelos tokens (`border-accent`), então funciona no claro e
 * no escuro.
 */
export function Loading({ size = "md", label, fill = "block", delayMs = 150, className }: LoadingProps) {
  const [shown, setShown] = useState(delayMs <= 0);
  useEffect(() => {
    if (delayMs <= 0) return;
    const timer = setTimeout(() => setShown(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);

  const block = fill === "block";
  // `inline` é sempre um `<span>` (nunca `<div>`) — precisa valer dentro de uma linha de texto
  // (`<p>…<Loading fill="inline" /> Carregando mais…</p>`); um `<div>` dentro de `<p>` é HTML
  // inválido e o navegador reparenta a árvore, quebrando o layout (achado real: console error "In
  // HTML, <div> cannot be a descendant of <p>" nas stories antes deste fix).
  const Tag = block ? "div" : "span";

  // Antes do atraso o bloco já reserva a altura (não pula o layout quando o spinner entra); inline não ocupa nada.
  if (!shown) {
    return block ? <div className={cn("w-full", BLOCK_MIN_HEIGHT[size], className)} aria-hidden data-testid="loading-pending" /> : null;
  }

  return (
    <Tag
      role="status"
      aria-live="polite"
      aria-label={label ?? "Carregando"}
      data-testid="loading"
      data-size={size}
      className={cn(
        block ? cn("flex w-full flex-col items-center justify-center gap-2", BLOCK_MIN_HEIGHT[size]) : "inline-flex items-center gap-1.5 align-middle",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "inline-block shrink-0 rounded-full border-accent/25 border-t-accent animate-spin motion-reduce:animate-pulse motion-reduce:border-accent",
          SPINNER_SIZE[size],
        )}
      />
      {label && <span className={cn("text-muted-foreground", size === "sm" ? "text-[11px]" : "text-xs")}>{label}</span>}
    </Tag>
  );
}
