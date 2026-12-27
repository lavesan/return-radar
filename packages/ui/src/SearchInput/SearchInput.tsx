import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { Search } from "lucide-react";
import { cn } from "../lib/cn";

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  size?: "sm" | "md" | "lg";
  /** Classes do contêiner (a caixa com a lupa) — largura, margem. As do `<input>` em si vão em `inputClassName`. */
  className?: string;
  inputClassName?: string;
  /** Algo depois do texto, ainda dentro da caixa (ex.: botão "limpar filtro"). */
  trailing?: ReactNode;
}

const SHELL = {
  sm: "h-8 gap-1.5 px-2.5 text-xs",
  md: "gap-2 px-3 py-1.5 text-sm",
  lg: "gap-2 rounded-lg px-3 py-2.5 text-sm",
} as const;
const ICON = { sm: 13, md: 14, lg: 16 } as const;

/**
 * Campo de busca: lupa + texto numa caixa só, com o foco (borda azul) na caixa toda. Serve pra filtro de lista e pra
 * autocomplete (passe `role="combobox"`, `aria-expanded`, `onKeyDown`… — tudo vai pro `<input>`; o `ref` também).
 */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { size = "md", className, inputClassName, trailing, ...rest },
  ref,
) {
  return (
    <div
      className={cn(
        "flex items-center rounded-md border border-border bg-surface transition-colors focus-within:border-accent",
        SHELL[size],
        className,
      )}
    >
      <Search size={ICON[size]} className="shrink-0 text-muted-foreground" aria-hidden />
      <input
        ref={ref}
        type="text"
        className={cn(
          "w-full min-w-0 bg-transparent text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
          inputClassName,
        )}
        {...rest}
      />
      {trailing}
    </div>
  );
});
