import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn, TONE_TEXT, type Tone } from "../lib/cn";
import { IconButton } from "../IconButton/IconButton";

export interface ToastProps {
  tone?: Tone;
  children: ReactNode;
  onDismiss?: () => void;
  /** ms até chamar `onDismiss` sozinho. `null` = fica até ser fechado à mão. */
  durationMs?: number | null;
}

const TONE_ICON: Record<Tone, typeof Info> = {
  positive: CheckCircle2,
  negative: XCircle,
  neutral: Info,
  warning: AlertTriangle,
  accent: Info,
};

/**
 * Um aviso avulso, empilhável, que aparece por cima da página e some sozinho — pra erros/sucessos de
 * uma AÇÃO (ex.: "não foi possível gerar o PDF"), nunca pra estado permanente da tela (isso é um
 * texto normal com `text-negative`). Use `useToast()` pra disparar; este componente sozinho é só a
 * peça visual (usado direto nas stories/testes).
 */
export function Toast({ tone = "neutral", children, onDismiss, durationMs = null }: ToastProps) {
  useEffect(() => {
    if (!durationMs || !onDismiss) return;
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [durationMs, onDismiss]);

  const Icon = TONE_ICON[tone];
  return (
    <div
      role={tone === "negative" ? "alert" : "status"}
      aria-live={tone === "negative" ? "assertive" : "polite"}
      data-testid="toast"
      data-tone={tone}
      className="flex items-start gap-2 rounded-[var(--radius-card)] border border-border bg-surface-elevated px-3 py-2.5 text-xs text-foreground shadow-[var(--shadow-pop)]"
    >
      <Icon size={15} aria-hidden className={cn("mt-0.5 shrink-0", TONE_TEXT[tone])} />
      <p className="flex-1 leading-relaxed">{children}</p>
      {onDismiss && <IconButton label="Dismiss notice" onClick={onDismiss} variant="ghost" size="xs" icon={<X size={13} aria-hidden />} />}
    </div>
  );
}

interface ToastInput {
  message: string;
  tone?: Tone;
  /** Padrão 6000ms. `null` = fica até ser fechado à mão. */
  durationMs?: number | null;
}

interface ToastContextValue {
  showToast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Monte UMA vez, perto da raiz do app (`main.tsx`, junto do `ThemeProvider`). Qualquer componente
 * chama `useToast().showToast(...)` pra empilhar um aviso — nunca `window.alert` nem um `<p>` de
 * erro que só aparece se o chamador lembrar de renderizar um. `container` só existe pra preview
 * lado a lado (`LightAndDark`); nunca passe isso na aplicação real (mesma regra do `Modal`).
 */
const noopSubscribe = () => () => {};
/** `false` while rendering on the server (and on hydration), `true` in the browser — portals need `document`. */
const useIsClient = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

export function ToastProvider({ children, container }: { children: ReactNode; container?: Element }) {
  const [toasts, setToasts] = useState<Array<{ id: number; message: string; tone: Tone; durationMs: number | null }>>([]);
  const nextId = useRef(0);
  const isClient = useIsClient();

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(({ message, tone = "neutral", durationMs = 6000 }: ToastInput) => {
    const id = nextId.current++;
    setToasts((prev) => [...prev, { id, message, tone, durationMs: durationMs ?? null }]);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {(isClient || container) && createPortal(
        <div data-testid="toast-viewport" className="fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
          {toasts.map((t) => (
            <Toast key={t.id} tone={t.tone} durationMs={t.durationMs} onDismiss={() => dismiss(t.id)}>
              {t.message}
            </Toast>
          ))}
        </div>,
        container ?? document.body,
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
