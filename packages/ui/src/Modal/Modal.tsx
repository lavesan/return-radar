import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "../lib/cn";
import { IconButton } from "../IconButton/IconButton";

// Pilha compartilhada de modais abertos (um `Modal` pode conter outro — `PromptDialog`/`ConfirmDialog`
// dentro de um `Modal` maior, ex. confirmar uma ação dentro de um modal de detalhes).
// Bug real (06/10/2026): sem isto, um único Escape fechava os DOIS ao mesmo tempo, porque cada `Modal`
// escuta `keydown` no `document` e o de fora (montado primeiro) respondia antes do de dentro. Só o
// modal do TOPO da pilha (o mais recente a abrir) reage ao Escape; os de baixo ficam em espera.
const openModalStack: symbol[] = [];

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Vira o título visível E o nome acessível (`aria-label`) do diálogo. */
  title: string;
  subtitle?: string;
  /** Ícone antes do título (já com `aria-hidden`). */
  icon?: ReactNode;
  /** Extras no cabeçalho, antes do X (ex.: um "como isso funciona?" com tooltip). */
  headerActions?: ReactNode;
  children: ReactNode;
  /** Rodapé fixo (nunca rola com o conteúdo) — os botões de ação (Cancelar/Salvar…). Traga seu
   * próprio `<div className="flex w-full ...">` pra controlar o alinhamento (justify-end,
   * justify-between com um texto de status à esquerda, etc.) — o Modal só dá a borda/padding/
   * posição fixa, não impõe alinhamento. */
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  /** `right`: painel lateral que desliza da direita, altura toda (redesign 22/10/2026 — estruturas agrupadas em
   * /padroes). `sheet`: no celular (abaixo de `sm`) uma folha que sobe do rodapé (até 88% da altura); a partir de `sm`, o
   * mesmo painel lateral do `right` (17/11/2026 — "Novo alerta" em /alertas). Mesmo diálogo (fundo, Escape, X, foco); só
   * muda onde e como aparece. */
  placement?: "center" | "right" | "sheet";
  /** Trava o fechamento por clique fora/Escape/X (ex.: enquanto grava). O botão do chamador continua mandando. */
  dismissible?: boolean;
  /** Onde portar o modal — só pra preview lado a lado (`LightAndDark`), que precisa CONTER o
   * `fixed` num quadro pequeno pra mostrar os dois temas juntos. Nunca passe isto na aplicação:
   * o padrão (`document.body`) é o que escapa de qualquer ancestral com `backdrop-filter`/
   * `filter`/`transform` (ver o porquê no comentário do componente). */
  container?: Element;
}

const WIDTH = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-5xl" } as const;

/**
 * O diálogo centralizado do app inteiro. Fecha clicando no fundo ou com Escape.
 * Regras que NÃO se quebram (foram bugs reais com o calendário do `DateTimePicker` dentro de modal):
 *  - nunca `stopPropagation` no painel — o fechamento por clique-fora do calendário depende do clique chegar ao documento;
 *  - `role="dialog"` fica no PAINEL (o fundo é `presentation`): é o painel que leitores de tela e testes devem enxergar;
 *  - o fundo só fecha quando o clique é NELE mesmo (`target === currentTarget`);
 *  - um Escape que outro componente já tratou (`defaultPrevented`, ex.: calendário aberto) não fecha o modal junto.
 *
 * Sempre um portal pra `document.body` (mesmo motivo do `Tooltip`) — bug real (25/09/2026):
 * aberto de dentro do cabeçalho (`WhaleAlertMenu`), o `fixed inset-0` ficava contido dentro do
 * próprio `<header>` (que tem `backdrop-blur-md`) em vez do viewport inteiro, porque
 * `backdrop-filter`/`filter`/`transform` num ANCESTRAL cria um novo "containing block" pra
 * descendente `position: fixed` — o modal aparecia espremido na altura do cabeçalho. Escapar via
 * portal evita isso não importa de onde o modal for aberto.
 *
 * Cabeçalho e rodapé (se `footer` vier) são fixos DENTRO do painel — só o corpo rola (bug real,
 * 25/09/2026: os botões Cancelar/Salvar do `WhaleAlertMenu` sumiam rolando a lista de moedas; agora
 * o painel inteiro é `flex-col` com `max-h-[85vh]`, cabeçalho e rodapé `shrink-0` e só o corpo tem
 * `overflow-y-auto` — o rodapé nunca fica em cima do conteúdo porque é uma linha própria do flex,
 * não algo sobreposto por cima do scroll).
 */
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  icon,
  headerActions,
  children,
  footer,
  size = "md",
  dismissible = true,
  container,
  placement = "center",
}: ModalProps) {
  const right = placement === "right";
  const sheet = placement === "sheet";
  const idRef = useRef<symbol | null>(null);
  if (!idRef.current) idRef.current = Symbol("modal");

  // Entra/sai da pilha enquanto estiver aberto — independente de `dismissible`, pra um modal travado
  // (ex. gravando) continuar bloqueando o Escape de qualquer modal aberto por baixo dele também.
  useEffect(() => {
    if (!open) return;
    const id = idRef.current!;
    openModalStack.push(id);
    return () => {
      const i = openModalStack.indexOf(id);
      if (i !== -1) openModalStack.splice(i, 1);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const id = idRef.current!;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      // Só o modal do topo da pilha reage — um Escape nunca atravessa pra um modal mais de baixo.
      if (openModalStack[openModalStack.length - 1] !== id) return;
      e.preventDefault();
      if (dismissible) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, dismissible]);

  if (!open) return null;

  return createPortal(
    <div
      role="presentation"
      data-testid="modal-backdrop"
      data-placement={placement}
      className={cn(
        "fixed inset-0 z-50 flex animate-[ds-fade-in_200ms_ease-out] bg-[var(--color-overlay)] backdrop-blur-sm",
        right
          ? "justify-end"
          : sheet
            ? "items-end justify-center sm:items-stretch sm:justify-end"
            : "items-start justify-center overflow-y-auto p-4 sm:items-center",
      )}
      onMouseDown={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "flex w-full flex-col border border-border bg-surface-elevated shadow-[var(--shadow-pop)]",
          right
            ? "h-full animate-[ds-slide-in-right_250ms_ease-out] rounded-l-[var(--radius-card)] border-r-0"
            : sheet
              ? "max-h-[88vh] animate-[ds-slide-in-up_250ms_ease-out] rounded-t-[var(--radius-card)] border-b-0 sm:h-full sm:max-h-none sm:animate-[ds-slide-in-right_250ms_ease-out] sm:rounded-none sm:rounded-l-[var(--radius-card)] sm:border-b sm:border-r-0"
              : "max-h-[85vh] animate-[ds-pop-in_220ms_cubic-bezier(0.2,0.8,0.2,1)] rounded-[var(--radius-card)]",
          WIDTH[size],
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex items-center gap-1.5">
            {icon}
            <div>
              <h2 className="text-sm font-semibold text-foreground">{title}</h2>
              {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerActions}
            <IconButton
              label="Fechar"
              onClick={onClose}
              variant="ghost"
              icon={<X size={16} aria-hidden />}
              tooltipSide="left"
            />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
        {footer && (
          <div className="flex shrink-0 items-center gap-2 border-t border-border px-4 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>,
    container ?? document.body,
  );
}
