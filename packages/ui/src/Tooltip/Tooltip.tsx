import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";

export interface TooltipProps {
  /** Short hover/focus hint — aim for ~4 words. Falsy = render children only. */
  label: ReactNode;
  /** Preferred side. Auto-flips + clamps if that side would be clipped/offscreen. */
  side?: "top" | "bottom" | "left" | "right";
  /** Allow a wider, wrapping bubble — for a few bullet points instead of one phrase. */
  wide?: boolean;
  /** Wider still than `wide` — for a small table instead of a few bullet points. Wins over `wide`
   * if both are set. */
  panel?: boolean;
  className?: string;
  children: ReactNode;
}

type Side = NonNullable<TooltipProps["side"]>;

const EDGE = 8; // min gap from the viewport edge
const GAP = 6; // gap between trigger and bubble
const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };

/**
 * Hover/focus tooltip. Rendered in a portal with `position: fixed`, so it can
 * NEVER be clipped by an `overflow` ancestor (a scrolling table cell, the modal
 * body, ...). Picks the preferred side, flips to the opposite if that would go
 * off-screen, then clamps inside the viewport as a last resort. Prefer this on
 * every icon-only control instead of the native `title`.
 */
export function Tooltip({
  label,
  side = "bottom",
  wide,
  panel,
  className,
  children,
}: TooltipProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  // Clique/toque no gatilho fecha a dica e o foco que vem logo depois NÃO a reabre (bug real, 22/10/2026: clicar no olho
  // de uma operação abria o painel lateral e a dica "Ver a operação inteira" ficava presa por cima dele). Foco pelo
  // teclado continua abrindo.
  const fromPointer = useRef(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !bubbleRef.current) return;
    const t = triggerRef.current.getBoundingClientRect();
    const b = bubbleRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const at = (s: Side) => {
      const cx = t.left + t.width / 2 - b.width / 2;
      const cy = t.top + t.height / 2 - b.height / 2;
      if (s === "bottom") return { top: t.bottom + GAP, left: cx };
      if (s === "top") return { top: t.top - GAP - b.height, left: cx };
      if (s === "left") return { top: cy, left: t.left - GAP - b.width };
      return { top: cy, left: t.right + GAP };
    };
    const fits = (p: { top: number; left: number }) =>
      p.top >= EDGE &&
      p.left >= EDGE &&
      p.top + b.height <= vh - EDGE &&
      p.left + b.width <= vw - EDGE;

    let chosen = at(side);
    for (const s of [side, OPPOSITE[side], "bottom", "top", "right", "left"] as Side[]) {
      const p = at(s);
      if (fits(p)) {
        chosen = p;
        break;
      }
    }
    setPos({
      top: Math.min(Math.max(chosen.top, EDGE), vh - b.height - EDGE),
      left: Math.min(Math.max(chosen.left, EDGE), vw - b.width - EDGE),
    });
  }, [open, side, label]);

  if (!label) return <>{children}</>;

  return (
    <span
      ref={triggerRef}
      className={cn("inline-flex", className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onPointerDown={() => {
        fromPointer.current = true;
        setOpen(false);
      }}
      onFocus={() => {
        if (fromPointer.current) {
          fromPointer.current = false;
          return;
        }
        setOpen(true);
      }}
      onBlur={() => {
        fromPointer.current = false;
        setOpen(false);
      }}
    >
      {children}
      {open &&
        createPortal(
          <div
            ref={bubbleRef}
            role="tooltip"
            style={pos ? { top: pos.top, left: pos.left } : { top: -9999, left: -9999 }}
            className={cn(
              // Microinteração do mockup 10: aparece com fade e sobe 4px depois de 300ms parado em cima (só CSS — já
              // está no DOM na hora, então leitores de tela e testes não esperam o atraso).
              "pointer-events-none fixed z-[100] animate-[ds-rise-in_160ms_ease-out_300ms_both] rounded-md border border-border bg-surface-elevated px-2 py-1 text-[11px] font-medium leading-tight text-foreground shadow-[var(--shadow-pop)]",
              panel
                ? "w-[22rem] whitespace-normal"
                : wide
                  ? "w-60 whitespace-normal"
                  : "max-w-xs whitespace-nowrap",
            )}
          >
            {label}
          </div>,
          document.body,
        )}
    </span>
  );
}
