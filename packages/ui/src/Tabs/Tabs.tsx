import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface TabItem {
  key: string;
  label: string;
  content: ReactNode;
  /** Contador ao lado do rótulo (ex.: operações ainda não vistas). 0/undefined = nada. Acima de 9 vira "9+". */
  badge?: number;
  /** Só na variante `side`: ícone e uma linha de explicação embaixo do rótulo. */
  icon?: ReactNode;
  hint?: string;
}

export interface TabsProps {
  tabs: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  /** `pills`: grupo de pílulas num trilho (o seletor de estágio de /medias no redesign); `underline` (padrão): abas com traço. */
  variant?: "underline" | "pills" | "side";
  /** Algo na mesma linha das abas, à direita (filtros rápidos). */
  trailing?: ReactNode;
  className?: string;
}

/**
 * Navegação de página inteira em abas (`role="tablist"`), controlada por `activeKey`/`onChange` —
 * diferente do `SegmentedControl`, que é pra alternância compacta de 2-3 opções dentro de um
 * formulário. Cada aba tem seu próprio painel (`role="tabpanel"`), montado só quando ativo.
 */
export function Tabs({
  tabs,
  activeKey,
  onChange,
  variant = "underline",
  trailing,
  className,
}: TabsProps) {
  const active = tabs.find((tab) => tab.key === activeKey) ?? tabs[0];
  const pills = variant === "pills";

  // Variante lateral (tela de ajustes, redesign 22/10/2026): menu à esquerda com ícone + explicação, conteúdo à direita;
  // no celular o menu vira uma faixa rolável no topo. Mesmos papéis (tablist/tab/tabpanel).
  if (variant === "side") {
    return (
      <div
        className={cn(
          "grid grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start",
          className,
        )}
      >
        {/* Celular: faixa que rola de lado, com 4px em cima e embaixo — sem isso o contorno de 1px da aba ativa era cortado
            pela rolagem (Valdery, 25/10/2026: "o border top está meio comido"). */}
        <div
          role="tablist"
          aria-orientation="vertical"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 scrollbar-none lg:sticky lg:top-20 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:py-0"
        >
          {tabs.map((tab) => {
            const isActive = tab.key === active?.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={isActive}
                aria-controls={`tabpanel-${tab.key}`}
                id={`tab-${tab.key}`}
                // O nome da aba é só o rótulo; a explicação vira a descrição (não muda como a aba é encontrada).
                aria-label={tab.label}
                aria-describedby={tab.hint ? `tab-hint-${tab.key}` : undefined}
                onClick={() => onChange(tab.key)}
                className={cn(
                  "group relative flex shrink-0 items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-[background-color,border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                  isActive
                    ? "border-accent/60 bg-accent/10 shadow-[0_0_0_1px_var(--color-accent)]"
                    : "border-border bg-surface-elevated hover:border-border-strong hover:bg-surface",
                )}
              >
                {tab.icon && (
                  <span
                    aria-hidden
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                      isActive
                        ? "bg-accent text-accent-foreground"
                        : "bg-surface text-muted-foreground group-hover:text-foreground",
                    )}
                  >
                    {tab.icon}
                  </span>
                )}
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block text-sm font-medium",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground group-hover:text-foreground",
                    )}
                  >
                    {tab.label}
                  </span>
                  {tab.hint && (
                    <span
                      id={`tab-hint-${tab.key}`}
                      className="hidden text-[11px] leading-snug text-muted-foreground lg:block"
                    >
                      {tab.hint}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
        {active && (
          <div
            role="tabpanel"
            id={`tabpanel-${active.key}`}
            aria-labelledby={`tab-${active.key}`}
            className="min-w-0 animate-[ds-rise-in_180ms_ease-out]"
          >
            {active.content}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <div className={cn("mb-4 flex flex-wrap items-center gap-3", !pills && "mb-5")}>
        <div
          role="tablist"
          className={cn(
            "flex gap-1 overflow-x-auto",
            pills
              ? "rounded-xl border border-border bg-surface p-1"
              : "min-w-0 flex-1 border-b border-border",
          )}
        >
          {tabs.map((tab) => {
            const isActive = tab.key === active?.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={isActive}
                aria-controls={`tabpanel-${tab.key}`}
                id={`tab-${tab.key}`}
                onClick={() => onChange(tab.key)}
                className={cn(
                  "shrink-0 text-[13.5px] font-medium transition-[color,background-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                  pills
                    ? cn(
                        "rounded-lg px-3.5 py-1.5",
                        isActive
                          ? "bg-accent text-accent-foreground shadow-[var(--shadow-accent)]"
                          : "text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
                      )
                    : cn(
                        "border-b-2 px-4 pb-3 pt-1",
                        isActive
                          ? "border-accent text-accent"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      ),
                )}
              >
                {tab.label}
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    data-testid={`tab-badge-${tab.key}`}
                    className={cn(
                      "ml-1.5 inline-flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-4",
                      pills && isActive
                        ? "bg-accent-foreground/25 text-accent-foreground"
                        : "bg-accent text-accent-foreground",
                    )}
                  >
                    {tab.badge > 9 ? "9+" : tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {trailing}
      </div>
      {active && (
        <div role="tabpanel" id={`tabpanel-${active.key}`} aria-labelledby={`tab-${active.key}`}>
          {active.content}
        </div>
      )}
    </div>
  );
}
