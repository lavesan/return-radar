import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../lib/cn";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `primary`: a ação principal da tela (uma por região). `secondary`: contorno. `ghost`: texto puro com fundo no hover.
   * `danger`: destrutivo. `link`: texto azul que sublinha no hover ("Todas", "voltar para a atual"). `subtle`: texto discreto
   * sublinhado pontilhado ("corrigir", "Tentar de novo", "Limpar filtros"). `dangerOutline`: destrutivo discreto (abre uma confirmação).
   * `plain`: só o texto, herda a cor e ilumina no hover (cabeçalho de coluna clicável). */
  variant?:
    "primary" | "secondary" | "ghost" | "danger" | "dangerOutline" | "link" | "subtle" | "plain";
  /** `inline` = sem altura nem padding, herda o tamanho do texto ao redor (para `link`/`subtle` no meio de uma frase). */
  size?: "xs" | "sm" | "md" | "inline";
  /** Mostra o spinner, desabilita e mantém o texto (o botão não pula de tamanho). */
  loading?: boolean;
  /** Ícone antes do texto (já com `aria-hidden`). */
  icon?: ReactNode;
}

const VARIANT = {
  primary:
    "bg-accent text-accent-foreground hover:brightness-110 hover:shadow-[var(--shadow-accent)]",
  secondary:
    "border border-border-strong bg-surface text-foreground hover:border-accent/40 hover:bg-accent-muted",
  ghost: "text-muted-foreground hover:bg-surface hover:text-foreground",
  danger: "bg-negative text-white hover:opacity-90",
  dangerOutline: "border border-negative/40 text-negative hover:bg-negative-muted",
  link: "text-accent hover:underline",
  plain: "hover:text-foreground",
  subtle:
    "text-muted-foreground underline decoration-dotted underline-offset-2 hover:text-foreground",
} as const;
const SIZE = {
  xs: "h-6 gap-1 px-2 text-[10px]",
  sm: "h-7 gap-1 px-2.5 text-[11px]",
  md: "h-9 gap-1.5 px-3 text-sm",
  inline: "gap-1",
} as const;

/**
 * O botão com texto do app inteiro (botão só com ícone é o `IconButton`). Foco, desabilitado e carregando iguais em toda
 * tela; `type="button"` por padrão (nunca envia formulário sem querer — passe `type="submit"` quando for o caso).
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    icon,
    className,
    children,
    disabled,
    type = "button",
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        // Microinteração do mockup 10: um tom mais claro no hover e encolhe 2% no clique (100 ms).
        "inline-flex shrink-0 items-center justify-center rounded-md font-medium transition-[color,background-color,border-color,box-shadow,filter,transform] duration-100 active:scale-[0.98] disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:opacity-50",
        VARIANT[variant],
        SIZE[size],
        className,
      )}
      {...rest}
    >
      {loading ? (
        <Loader2 size={size === "md" ? 14 : 12} className="animate-spin" aria-hidden />
      ) : (
        icon
      )}
      {children}
    </button>
  );
});
