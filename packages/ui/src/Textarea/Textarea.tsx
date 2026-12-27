import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  /** `vertical` (padrão): o usuário arrasta o canto. `none`: altura fixa pelo `rows` (caixas de chat). */
  resize?: "vertical" | "none";
}

/** Campo de texto de VÁRIAS linhas (justificativas, observações). Mesmo visual do `Input`; redimensionável na vertical. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ invalid = false, resize = "vertical", className, rows = 4, ...rest }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(
        resize === "none" ? "resize-none" : "resize-y",
        "w-full rounded-md border bg-background px-2.5 py-2 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-60",
        invalid ? "border-negative" : "border-border-strong focus:border-accent",
        className,
      )}
      {...rest}
    />
  );
});
