import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import { Modal } from "../Modal/Modal";

export interface ConfirmDialogProps {
  open: boolean;
  /** Vira o título do modal. */
  title: string;
  /** A pergunta/explicação — texto simples ou markup curto (ex.: destacar o nome do item). */
  description: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  /** `true` (padrão) = ação destrutiva/irreversível-ish (remover, apagar, desconectar) — botão vermelho.
   * `false` = confirmação neutra (ex.: "restaurar este resultado?"). */
  danger?: boolean;
  /** Enquanto a ação confirmada está em andamento no servidor — desabilita os dois botões e mostra o spinner no de confirmar. */
  loading?: boolean;
  /** Repassado pro `Modal` — só pra preview lado a lado (`LightAndDark`), nunca na aplicação. */
  container?: Element;
}

/**
 * Confirmação reutilizável pra qualquer ação que valha perguntar antes (Valdery, 22/09/2026: "a
 * gente já tem o componente modal, então bora reutilizar ele... não estou falando de um alert
 * nativo do browser"). NUNCA `window.confirm`/`window.alert` — todo "tem certeza?" do app usa isto.
 * Fundo/Escape/X sempre CANCELAM (nunca confirmam sozinhos) — a única forma de confirmar é clicar
 * no botão. Trava fundo/Escape/X enquanto `loading` (a ação já está em andamento no servidor).
 */
export function ConfirmDialog({
  open,
  title,
  description,
  onConfirm,
  onCancel,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  danger = true,
  loading = false,
  container,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      dismissible={!loading}
      container={container}
      footer={
        <div className="flex w-full justify-end gap-2">
          <Button onClick={onCancel} disabled={loading} variant="secondary" size="sm" data-testid="confirm-dialog-cancel">
            {cancelLabel}
          </Button>
          <Button onClick={onConfirm} loading={loading} variant={danger ? "danger" : "primary"} size="sm" data-testid="confirm-dialog-confirm">
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="text-sm text-foreground">{description}</div>
    </Modal>
  );
}
