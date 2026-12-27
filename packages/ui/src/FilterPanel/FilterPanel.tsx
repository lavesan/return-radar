import { useState, type ReactNode } from "react";
import { Info, SlidersHorizontal } from "lucide-react";
import { Button } from "../Button/Button";
import { Tooltip } from "../Tooltip/Tooltip";
import { cn } from "../lib/cn";

export interface FilterGroupDef {
  key: string;
  /** Título pequeno em caixa alta (ex.: "Tipo do trader"). */
  title: string;
  /** Explicação no "i" ao lado do título. */
  hint?: ReactNode;
  content: ReactNode;
  /** Ao lado do título, fora da caixa alta (ex.: um selo com contagem). */
  aside?: ReactNode;
  /** Grupo que continua à mostra no celular sem abrir "Filtros (N)" (logo abaixo da linha de cima). Ponha-o primeiro. */
  alwaysVisible?: boolean;
  className?: string;
}

export interface FilterPanelProps {
  /** Linha de cima, sempre visível (busca e controles principais). Ocupa o espaço que sobrar. */
  top?: ReactNode;
  /** À direita da linha de cima (ordenação, total de itens…). */
  topAside?: ReactNode;
  groups: FilterGroupDef[];
  /** Quantos filtros do painel estão ligados — "Filtros ativos: N" e o "Filtros (N)" do celular. */
  activeCount: number;
  /** "Limpar": volta os filtros do painel ao padrão (quem chama decide o que manter). */
  onClear: () => void;
  /** Texto do botão de limpar (padrão "Limpar"; nas páginas, "Limpar filtros"). */
  clearLabel?: string;
  /** Colunas dos grupos no desktop (classe Tailwind `lg:grid-cols-[…]`). Padrão: uma por grupo, do tamanho do conteúdo. */
  columnsClassName?: string;
  /** `data-testid` da raiz; derivados: `-toggle`, `-panel`, `-active`, `-clear`. */
  testId?: string;
  /** Um cartão só: a linha de cima e os grupos ficam dentro da mesma moldura (padrão: só os grupos têm moldura). */
  singleCard?: boolean;
  className?: string;
}

/**
 * Barra de filtros do app (Valdery, 20/11/2026 — o padrão aprovado no seletor de carteira, mockup nº 21, aplicado a /padroes,
 * /medias e /analises-historicas): linha de cima com busca e controles principais; painel com GRUPOS rotulados (título pequeno
 * em caixa alta + "i" com a explicação); rodapé "Filtros ativos: N" + "Limpar". Abaixo de `lg` o painel fica atrás de
 * "Filtros (N)" — menos o grupo `alwaysVisible`. `singleCard` junta tudo numa moldura só. Só apresentação: os controles de
 * cada grupo vêm prontos de quem usa.
 */
export function FilterPanel({ top, topAside, groups, activeCount, onClear, clearLabel = "Limpar", columnsClassName, testId, singleCard = false, className }: FilterPanelProps) {
  const [open, setOpen] = useState(false);
  const tid = (suffix: string) => (testId ? `${testId}-${suffix}` : undefined);
  // Com um grupo `alwaysVisible`, o painel nunca some no celular: quem se esconde são os OUTROS grupos e o rodapé.
  const pinned = groups.some((g) => g.alwaysVisible);
  const closedOnSmall = !open && "max-lg:hidden";
  return (
    <section
      className={cn("flex flex-col", singleCard ? "gap-3 rounded-lg border border-border bg-surface p-3" : "gap-2", className)}
      data-testid={testId}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {top && <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{top}</div>}
        <div className={cn("flex items-center gap-2", !top && "sm:ml-auto")}>
          {topAside}
          <Button
            variant="secondary"
            size="sm"
            className="lg:hidden"
            icon={<SlidersHorizontal size={13} aria-hidden />}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            data-testid={tid("toggle")}
          >
            Filtros{activeCount > 0 ? ` (${activeCount})` : ""}
          </Button>
        </div>
      </div>
      <div
        className={cn(singleCard ? "border-t border-border pt-3" : "rounded-lg border border-border bg-surface p-3", !open && !pinned && "hidden lg:block")}
        data-testid={tid("panel")}
      >
        <div className={cn("grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2", columnsClassName ?? "lg:flex lg:flex-wrap lg:items-start")}>
          {groups.map((g) => {
            const title = (
              <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {g.title}
                {g.hint && (
                  <Tooltip wide label={g.hint}>
                    <span aria-label={`O que é: ${g.title}`} className="text-subtle-foreground">
                      <Info size={11} aria-hidden />
                    </span>
                  </Tooltip>
                )}
              </span>
            );
            return (
              <div
                key={g.key}
                className={cn("flex min-w-0 flex-col gap-1.5", g.alwaysVisible ? !open && "max-lg:col-span-full" : pinned && closedOnSmall, g.className)}
                data-filter-group={g.key}
              >
                {g.aside ? (
                  <div className="-my-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                    {title}
                    {g.aside}
                  </div>
                ) : (
                  title
                )}
                {g.content}
              </div>
            );
          })}
        </div>
        <div className={cn("mt-3 flex items-center justify-end gap-2 border-t border-border pt-2.5", pinned && closedOnSmall)}>
          <span className="text-[11px] text-muted-foreground" data-testid={tid("active")}>
            {activeCount === 0 ? "Nenhum filtro ativo" : `Filtros ativos: ${activeCount}`}
          </span>
          <Button variant="secondary" size="xs" disabled={activeCount === 0} onClick={onClear} data-testid={tid("clear")}>
            {clearLabel}
          </Button>
        </div>
      </div>
    </section>
  );
}
