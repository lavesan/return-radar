import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface ListButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** A linha atual/selecionada (opção ativa do autocomplete, item aberto de um histórico). */
  active?: boolean;
  /** Espaçamento interno: `sm` (opção de lista), `md` (cabeçalho de seção recolhível, item de menu), `none` (a linha cuida disso). */
  density?: "none" | "sm" | "md";
  /** `between` (padrão): conteúdo numa linha, pontas afastadas. `start`: numa linha, junto à esquerda (pode quebrar). `top`: pontas afastadas, alinhado ao topo. `stacked`: em coluna (título em cima, detalhe embaixo). */
  layout?: "between" | "start" | "top" | "stacked";
}

const LAYOUT = {
  between: "items-center justify-between gap-3",
  start: "items-center gap-2",
  top: "items-start justify-between gap-2",
  stacked: "flex-col gap-0.5",
} as const;
const DENSITY = { none: "", sm: "px-2.5 py-1.5", md: "px-3 py-2" } as const;

/**
 * A linha clicável que ocupa a largura toda: opção de autocomplete (`role="option"`), item de histórico/notificação, item de
 * menu, cabeçalho de seção recolhível (`aria-expanded`). O conteúdo é do chamador; o tamanho da letra também (herda).
 */
export const ListButton = forwardRef<HTMLButtonElement, ListButtonProps>(function ListButton(
  { active = false, density = "sm", layout = "between", className, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "flex w-full rounded-md text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-60",
        LAYOUT[layout],
        DENSITY[density],
        active ? "bg-accent-muted text-foreground" : "hover:bg-surface",
        className,
      )}
      {...rest}
    />
  );
});
