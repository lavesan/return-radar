import * as Popover from "@radix-ui/react-popover";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface DropdownProps {
  /** O que abre o menu — normalmente um `IconButton` ou `Button`. Qualquer componente com `ref` (todo componente deste pacote aceita). */
  trigger: ReactNode;
  children: ReactNode;
  /** Controlado (opcional) — sem isso o próprio Dropdown guarda o estado aberto/fechado. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "center" | "end";
  className?: string;
}

/**
 * O painel flutuante genérico do app: um trigger abre um conteúdo ancorado, sempre dentro da tela
 * (celular incluso), fecha ao clicar fora ou Escape. Use este componente pra QUALQUER menu
 * suspenso — nunca um `useState`+`useRef`+listener de `mousedown` feito na mão.
 */
export function Dropdown({ trigger, children, open, onOpenChange, align = "end", className }: DropdownProps) {
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align={align}
          sideOffset={8}
          collisionPadding={8}
          avoidCollisions
          sticky="always"
          className={cn(
            "z-[80] max-h-[var(--radix-popover-content-available-height)] w-[min(20rem,calc(100vw-2rem))] max-w-[var(--radix-popover-content-available-width)] overflow-y-auto rounded-[var(--radius-card)] border border-border bg-surface-elevated text-foreground shadow-[var(--shadow-pop)]",
            className,
          )}
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
