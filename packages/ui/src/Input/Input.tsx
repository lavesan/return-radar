import { forwardRef, type ReactNode, type InputHTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Estado de erro: borda vermelha + `aria-invalid`. A mensagem de erro é do chamador (fica junto do campo). */
  invalid?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  /** Ícone dentro do campo, à esquerda (ex.: envelope no e-mail). Decorativo. */
  leading?: ReactNode;
  /** Algo dentro do campo, à direita (ex.: o botão de mostrar a senha). */
  trailing?: ReactNode;
}

const INPUT_SIZE = {
  sm: "h-7 px-2 text-[11px]",
  md: "h-8 px-2.5 text-xs",
  lg: "h-9 px-3 text-sm",
  xl: "h-11 rounded-lg px-3.5 text-sm",
} as const;

/**
 * O campo de texto de UMA linha do app inteiro (texto, número, preço). Nunca escreva um `<input>` solto com as classes copiadas: use este,
 * pra borda, foco, erro, desabilitado e tamanho ficarem iguais em todo lugar. Data e hora: use o `DateTimePicker`.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid = false, size = "md", leading, trailing, className, ...rest },
  ref,
) {
  const input = (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        "w-full rounded-md border bg-background text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-60",
        invalid ? "border-negative" : "border-border-strong focus:border-accent",
        INPUT_SIZE[size],
        !!leading && "pl-10",
        !!trailing && "pr-11",
        className,
      )}
      {...rest}
    />
  );
  if (!leading && !trailing) return input;
  return (
    <span className="relative flex w-full items-center">
      {leading && (
        <span
          aria-hidden
          className="pointer-events-none absolute left-3.5 flex text-muted-foreground"
        >
          {leading}
        </span>
      )}
      {input}
      {trailing && <span className="absolute right-1.5 flex">{trailing}</span>}
    </span>
  );
});
