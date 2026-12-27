import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface FieldProps {
  label: ReactNode;
  children: ReactNode;
  /** `plain`: rótulo normal (formulários, login). `caps`: rótulo pequeno em maiúsculas (grades de números densas). */
  variant?: "plain" | "caps";
  /** Dica pequena abaixo do campo. */
  hint?: ReactNode;
  /** Mensagem de erro abaixo do campo (`role="alert"`); deixe o `Input` com `invalid` também. */
  error?: ReactNode;
  className?: string;
}

/**
 * Rótulo + campo: o `<label>` envolve o controle, então clicar no texto foca o campo e o texto vira o nome acessível
 * (`getByLabelText`). Use com `Input`, `Textarea`, `Select`… em vez de montar `<label className="flex flex-col…">` à mão.
 */
export function Field({ label, children, variant = "plain", hint, error, className }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label className={cn("flex flex-col text-muted-foreground", variant === "caps" ? "gap-0.5" : "gap-1 text-xs")}>
        <span className={cn(variant === "caps" && "text-[10px] uppercase tracking-wide")}>{label}</span>
        {children}
      </label>
      {hint && !error && <p className="text-[10px] text-muted-foreground">{hint}</p>}
      {error && (
        <p role="alert" className="text-[11px] text-negative">
          {error}
        </p>
      )}
    </div>
  );
}
