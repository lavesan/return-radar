import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../lib/cn";
import { ListButton } from "../ListButton/ListButton";

export interface DisclosureProps {
  /** Conteúdo do cabeçalho clicável (ex.: "Itens disponíveis · 29") — o nome acessível do botão. */
  summary: ReactNode;
  /** Começa fechado por padrão — só abre quando o usuário clica. Ignorado se `open` for passado
   * (modo controlado). */
  defaultOpen?: boolean;
  /** Modo controlado (ex.: estado persistido na query string, Valdery 26/09/2026) — passe junto
   * com `onOpenChange`. Sem isso, o componente guarda o estado sozinho (`defaultOpen`). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
  className?: string;
  /**
   * `section` (redesign 22/10/2026): bloco de fim de página — cartão com ícone num quadradinho, o `summary` como título,
   * `description` embaixo e `badge` (ex.: a contagem) ao lado do título. Usado em "Histórico de padrões", "Operações que
   * não entrei" e "Arquivadas".
   */
  variant?: "default" | "section";
  icon?: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
}

/**
 * Seção recolhível, tipo `<details>`, mas com a ANIMAÇÃO de abrir/fechar que o `<details>` nativo
 * não dá (Valdery, 25/09/2026: "pode ser um componente tipo details, mas com animação que se
 * expande ao ser aberto e começa fechado"). O gatilho é um `ListButton` (clicável, `aria-expanded`)
 * — NUNCA um checkbox que abre um menu ao lado ("isto é feito demais"). Fundo `bg-surface` (mesmo
 * tom da caixa "Alertas usados na última hora" do Whale Alert) pra se destacar do fundo da página
 * (Valdery, 26/09/2026).
 *
 * A animação usa o truque de CSS `grid-template-rows: 0fr → 1fr` (sem medir altura em JS, sem
 * `max-height` chutado — funciona pra qualquer altura de conteúdo, inclusive dinâmica).
 */
export function Disclosure({
  summary,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  children,
  className,
  variant = "default",
  icon,
  description,
  badge,
}: DisclosureProps) {
  const section = variant === "section";
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : internalOpen;
  const toggle = () => {
    const next = !open;
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };
  return (
    <div
      className={cn(
        section
          ? "overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface-elevated shadow-[var(--shadow-card)]"
          : "rounded-md border border-border bg-surface",
        className,
      )}
    >
      <ListButton
        density="md"
        aria-expanded={open}
        onClick={toggle}
        className={cn(
          "text-foreground",
          section ? "gap-3 px-4 py-3 hover:bg-surface" : "text-xs font-semibold hover:bg-surface-elevated",
        )}
      >
        {section ? (
          <span className="flex min-w-0 items-center gap-3">
            {icon && (
              <span
                aria-hidden
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-accent"
              >
                {icon}
              </span>
            )}
            <span className="min-w-0 text-left">
              <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                {summary}
                {badge}
              </span>
              {description && (
                <span className="block text-xs font-normal text-muted-foreground">{description}</span>
              )}
            </span>
          </span>
        ) : (
          summary
        )}
        <ChevronDown
          size={section ? 16 : 14}
          aria-hidden
          className={cn(
            "shrink-0 transition-transform duration-200",
            section && "text-muted-foreground",
            open && "rotate-180",
          )}
        />
      </ListButton>
      <div
        data-testid="disclosure-content"
        className="grid transition-[grid-template-rows] duration-200 ease-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        {/* `min-h-0` é o pulo do gato do truque 0fr/1fr: sem isto, o item do grid respeita a altura
         * MÍNIMA do conteúdo (min-height: auto por padrão) e o wrapper nunca chega a 0px de
         * verdade, mesmo com overflow-hidden (confirmado inspecionando o layout real). NOTA de
         * teste: mesmo com isto certo (wrapper em 0px, clipado), um `<span>` lá dentro ainda tem
         * SEU PRÓPRIO `getBoundingClientRect()` não-vazio — é assim que o browser funciona, não é
         * bug — então `toBeVisible()` num elemento de dentro do conteúdo NÃO detecta o fechamento;
         * meça a altura deste wrapper (`disclosure-content`) em vez disso. */}
        <div className="min-h-0 overflow-hidden">
          <div className={cn("border-t border-border", section ? "p-4" : "p-3")}>{children}</div>
        </div>
      </div>
    </div>
  );
}
