import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "role" | "aria-checked"> {
  checked: boolean;
  /** Recebe o valor PEDIDO (o contrário do atual). Não muda sozinho: o chamador decide (ex.: abrir um modal de confirmação antes de ligar). */
  onCheckedChange: (next: boolean) => void;
}

/**
 * O interruptor liga/desliga do app inteiro (`role="switch"`). É controlado: o visual segue `checked` e só muda quando o
 * chamador muda o valor. Dê um nome acessível (`aria-label`) ou coloque dentro de um `<label>`.
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch({ checked, onCheckedChange, className, disabled, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-accent" : "bg-border-strong",
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden
        className={cn("inline-block h-5 w-5 shrink-0 rounded-full bg-white shadow transition-transform", checked ? "translate-x-5" : "translate-x-0.5")}
      />
    </button>
  );
});
