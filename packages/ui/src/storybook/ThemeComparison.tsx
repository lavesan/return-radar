import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface ThemeComparisonProps {
  children: ReactNode;
  /** Título opcional acima dos dois painéis (ex.: o estado que está sendo mostrado). */
  label?: string;
  /** Empilha os painéis em vez de lado a lado (componentes largos: cards, tabelas, modais). */
  stacked?: boolean;
}

/**
 * SÓ PRA STORYBOOK. Mostra o mesmo componente no modo CLARO e no ESCURO ao mesmo tempo, cada um num painel com os
 * tokens do próprio tema (`.light` / `.dark` redeclaram as variáveis do subárvore, veja `tokens.css`) — independente do
 * botão de tema da barra do Storybook. Toda story `LightAndDark` de um componente deve usar isto.
 *
 * Limite conhecido: coisas que o Radix renderiza num portal (calendário do DateTimePicker, tooltip) saem do painel e
 * pegam o tema global; pra elas, mostre o estado fechado aqui e troque o tema da barra pra ver o aberto.
 */
export function ThemeComparison({ children, label, stacked = false }: ThemeComparisonProps) {
  return (
    <div className="flex flex-col gap-3" data-testid="theme-comparison">
      {label && <p className="text-sm font-semibold text-foreground">{label}</p>}
      <div className={cn("flex gap-4", stacked ? "flex-col" : "flex-wrap")}>
        <ThemePanel mode="light">{children}</ThemePanel>
        <ThemePanel mode="dark">{children}</ThemePanel>
      </div>
    </div>
  );
}

function ThemePanel({ mode, children }: { mode: "light" | "dark"; children: ReactNode }) {
  return (
    <div
      data-testid={`theme-panel-${mode}`}
      className={cn(
        "min-w-[260px] flex-1 rounded-[var(--radius-card)] border border-border bg-background p-5 text-foreground",
        mode,
      )}
    >
      <p className="mb-3 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        {mode === "light" ? "Claro" : "Escuro"}
      </p>
      {children}
    </div>
  );
}
