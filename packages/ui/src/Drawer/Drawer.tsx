import { useEffect, useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";
import { Tooltip } from "../Tooltip/Tooltip";

export interface DrawerProps {
  open: boolean;
  /** Chamado ao clicar na aba/barra sempre visível. */
  onOpen: () => void;
  /** Lado direito: com `onClose`, a aba acompanha o painel aberto e vira "›" pra fechar por ela também. Sem `onClose`,
   * fechar é só com o botão do próprio conteúdo (cabeçalho do chamador). */
  onClose?: () => void;
  /** `right`: etiqueta pequena "‹ Assistente" no meio da borda direita + painel de 420px que desliza (desktop). `bottom`: barra
   * no rodapé + folha de 75% da altura (celular). */
  side: "right" | "bottom";
  /** Texto da aba/barra fixa ("Assistente"). */
  launcherLabel: string;
  launcherIcon: ReactNode;
  /** Dica nativa da aba (`title`) — use `launcherTooltip` pra uma dica rica. */
  launcherTitle?: string;
  /** Dica rica (título + texto) que aparece ao passar o mouse na aba do lado direito, à esquerda dela. */
  launcherTooltip?: ReactNode;
  /** No celular a barra fica acima de uma navegação inferior: distância do rodapé (classe Tailwind `bottom-*`). */
  bottomOffsetClassName?: string;
  /**
   * Aberto, um clique/toque FORA do painel (e fora da aba) fecha — chama `onClose` (Valdery, 22/10/2026: "um clique fora do
   * chat deve fechar automaticamente, no mobile e no desktop"). Não contam como fora: diálogos (`role="dialog"`), listas
   * e popovers abertos de dentro do painel (Select, calendário, Radix) e qualquer coisa marcada com
   * `data-keep-drawer-open`.
   */
  closeOnOutsideClick?: boolean;
  children: ReactNode;
}

const INSIDE_SELECTORS =
  '[role="dialog"], [data-radix-popper-content-wrapper], [data-ds-select-list], [data-keep-drawer-open]';

/**
 * Painel que desliza sobre a página (o chat do assistente): uma aba SEMPRE visível (`side="right"`: etiqueta "‹ ✦ Assistente" presa no
 * meio da borda direita — redesign de 22/10/2026, no lugar da tira vertical) ou uma barra no rodapé (`side="bottom"`) e,
 * aberto, o painel entrando por cima da página. Não é um diálogo (não trava a página): use `Modal` para isso. O conteúdo
 * (cabeçalho com o botão de fechar, corpo) é do chamador. Movimento curto (150–250ms); quem pede "reduzir movimento" no
 * sistema fica sem animação (regra global do app).
 */
export function Drawer({
  open,
  onOpen,
  onClose,
  side,
  launcherLabel,
  launcherIcon,
  launcherTitle,
  launcherTooltip,
  bottomOffsetClassName,
  closeOnOutsideClick = false,
  children,
}: DrawerProps) {
  const right = side === "right";
  const panelRef = useRef<HTMLDivElement>(null);
  const tabRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !closeOnOutsideClick || !onClose) return;
    // Captura do documento: um `stopPropagation` de qualquer tela não impede o fechamento.
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (panelRef.current?.contains(target) || tabRef.current?.contains(target)) return;
      if (target.closest(INSIDE_SELECTORS)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open, closeOnOutsideClick, onClose]);
  // Aberto e com `onClose`: a aba continua visível colada no painel, e clicar nela fecha.
  const tabCloses = right && open && !!onClose;
  const tab = (
    <button
      type="button"
      onClick={tabCloses ? onClose : onOpen}
      title={launcherTooltip ? undefined : launcherTitle}
      aria-expanded={right ? open : undefined}
      data-state={open ? "open" : "closed"}
      className={cn(
        "flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
        right
          ? cn(
              "h-9 gap-1.5 rounded-l-[10px] border border-r-0 border-border bg-surface-elevated pl-2 pr-3 text-xs font-semibold text-foreground shadow-[var(--shadow-pop)]",
              "transition-[transform,box-shadow,border-color] duration-150 ease-out hover:-translate-x-1 hover:border-highlight/60 hover:shadow-[var(--shadow-glow)]",
            )
          : "w-full justify-center gap-2 border-t border-border bg-surface-elevated px-4 py-3 text-xs font-semibold text-foreground shadow-[var(--shadow-pop)]",
      )}
    >
      {right &&
        (tabCloses ? (
          <ChevronRight size={14} aria-hidden className="text-muted-foreground" />
        ) : (
          <ChevronLeft size={14} aria-hidden className="text-muted-foreground" />
        ))}
      {launcherIcon}
      <span>{launcherLabel}</span>
    </button>
  );

  return (
    <>
      <div
        ref={tabRef}
        className={cn(
          "fixed z-50",
          right
            ? cn(
                "top-1/2 -translate-y-1/2 transition-[right] duration-250 ease-out",
                // fechado: rente à borda; aberto: encostado no painel (só quando a aba também fecha — senão some atrás dele).
                tabCloses ? "right-[min(420px,100vw)]" : "right-0",
                open && !onClose && "pointer-events-none opacity-0",
              )
            : cn(
                "inset-x-0",
                bottomOffsetClassName ?? "bottom-0",
                open && "pointer-events-none opacity-0",
              ),
        )}
      >
        {right && launcherTooltip && !open ? (
          <Tooltip label={launcherTooltip} side="left" wide>
            {tab}
          </Tooltip>
        ) : (
          tab
        )}
      </div>
      <div
        ref={panelRef}
        role={right ? "complementary" : undefined}
        aria-label={right ? launcherLabel : undefined}
        className={cn(
          "fixed z-40 flex flex-col border-border bg-surface-elevated shadow-[var(--shadow-pop)] transition-transform duration-250 ease-out",
          right
            ? cn(
                "inset-y-0 right-0 w-[min(420px,100vw)] border-l",
                open ? "translate-x-0" : "translate-x-full",
              )
            : cn(
                "inset-x-0 bottom-0 z-50 h-[75vh] rounded-t-[var(--radius-card)] border",
                open ? "translate-y-0" : "translate-y-full",
              ),
        )}
      >
        {children}
      </div>
    </>
  );
}
