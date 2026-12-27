import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../lib/cn";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** O texto ao lado da caixa. Clicar nele também marca/desmarca; é o nome acessível do campo. */
  children?: ReactNode;
  size?: "sm" | "md";
  /** Caixa à direita do texto (listas de configuração: texto à esquerda, caixa no fim). */
  boxSide?: "start" | "end";
  /** O rótulo ocupa a linha toda (itens de lista clicáveis por inteiro). Implícito com `boxSide="end"`. */
  fullWidth?: boolean;
}

const BOX_SIZE = { sm: "h-3.5 w-3.5", md: "h-4 w-4" } as const;

/**
 * A caixa de marcar do app inteiro — nunca escreva `<input type="checkbox">` solto. O `<input>` real fica dentro (só
 * escondido visualmente), então teclado, foco, `getByRole("checkbox")` e formulários funcionam como nativo.
 * `className` vai no `<label>` (o alvo de clique inteiro).
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { children, size = "md", boxSide = "start", fullWidth = false, className, checked, defaultChecked, disabled, ...rest },
  ref,
) {
  return (
    <label
      className={cn(
        "flex items-center gap-2 text-xs",
        fullWidth || boxSide === "end" ? "w-full" : "w-fit",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        boxSide === "end" && "justify-between",
        className,
      )}
    >
      {/* O `<input>` real cobre a caixa (invisível, por cima): clicar/tocar/`getByRole("checkbox")` acerta o controle de verdade, e o
          `peer` pinta a caixa (irmã dele) quando marcado, sem estado em JS — funciona controlado ou não. */}
      <span className={cn("relative inline-flex shrink-0", boxSide === "end" && "order-last")}>
        <input
          ref={ref}
          type="checkbox"
          className="peer absolute inset-0 m-0 h-full w-full cursor-[inherit] opacity-0"
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          {...rest}
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none flex shrink-0 items-center justify-center rounded border border-border-strong bg-background text-accent-foreground transition-colors",
            "peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50",
            "[&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100",
            BOX_SIZE[size],
          )}
        >
          <Check size={size === "sm" ? 10 : 12} strokeWidth={3} />
        </span>
      </span>
      {children != null && <span className="min-w-0">{children}</span>}
    </label>
  );
});
