import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { Button } from "../Button/Button";
import { Field } from "../Field/Field";
import { Input } from "../Input/Input";
import { Modal } from "../Modal/Modal";
import { Textarea } from "../Textarea/Textarea";

export interface PromptDialogProps {
  open: boolean;
  /** Vira o título do modal. */
  title: string;
  /** A pergunta/explicação acima do campo — texto simples ou markup curto. */
  description?: ReactNode;
  /** Rótulo do campo (vira o nome acessível dele). */
  label: string;
  placeholder?: string;
  /** Texto com que o campo já vem preenchido ao abrir (ex.: o label do save point). */
  defaultValue?: string;
  /** `true` (padrão): `Textarea` (motivo, justificativa). `false`: `Input` de uma linha (nome, rótulo curto). */
  multiline?: boolean;
  /** `true` (padrão): o botão de confirmar fica desabilitado enquanto o texto (sem espaços nas pontas) estiver vazio. */
  required?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Enquanto a ação confirmada está em andamento no servidor — desabilita tudo e trava fundo/Escape/X. */
  loading?: boolean;
  /** Recebe o texto já sem espaços nas pontas. */
  onConfirm: (value: string) => void;
  onCancel: () => void;
  /** Repassado pro `Modal` — só pra preview lado a lado (`LightAndDark`), nunca na aplicação. */
  container?: Element;
}

/**
 * "Pergunta um texto" reutilizável — o substituto do `window.prompt` (Valdery, 06/10/2026: "ao clicar na estrela
 * aparece esse alert... Não quero isso: usar nosso modal de confirmação"). NUNCA `window.prompt`: todo motivo,
 * justificativa ou nome que o app pede usa isto. Mesmas garantias do `ConfirmDialog`: fundo/Escape/X sempre CANCELAM,
 * a única forma de confirmar é o botão (ou Enter no campo de uma linha / Ctrl+Enter ou Cmd+Enter no de várias), e
 * fundo/Escape/X travam enquanto `loading`. Foco inicial no campo, com o cursor no fim do `defaultValue`.
 */
export function PromptDialog(props: PromptDialogProps) {
  // Só monta o corpo enquanto aberto: fechar e reabrir sempre volta ao `defaultValue` (estado zerado no remount).
  if (!props.open) return null;
  return <OpenPromptDialog {...props} />;
}

function OpenPromptDialog({
  title,
  description,
  label,
  placeholder,
  defaultValue = "",
  multiline = true,
  required = true,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  loading = false,
  onConfirm,
  onCancel,
  container,
}: PromptDialogProps) {
  const [value, setValue] = useState(defaultValue);
  const fieldRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const trimmed = value.trim();
  const canConfirm = !loading && (!required || trimmed.length > 0);

  useEffect(() => {
    const el = fieldRef.current;
    if (!el) return;
    el.focus();
    const end = el.value.length;
    el.setSelectionRange(end, end);
  }, []);

  const confirm = () => {
    if (canConfirm) onConfirm(trimmed);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key !== "Enter") return;
    if (multiline && !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    confirm();
  };

  return (
    <Modal
      open
      onClose={onCancel}
      title={title}
      size="sm"
      dismissible={!loading}
      container={container}
      footer={
        <div className="flex w-full justify-end gap-2">
          <Button onClick={onCancel} disabled={loading} variant="secondary" size="sm" data-testid="prompt-dialog-cancel">
            {cancelLabel}
          </Button>
          <Button onClick={confirm} disabled={!canConfirm} loading={loading} variant="primary" size="sm" data-testid="prompt-dialog-confirm">
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3" data-testid="prompt-dialog">
        {description && <div className="text-sm text-foreground">{description}</div>}
        <Field label={label}>
          {multiline ? (
            <Textarea
              ref={fieldRef as RefObject<HTMLTextAreaElement>}
              rows={4}
              value={value}
              placeholder={placeholder}
              disabled={loading}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              data-testid="prompt-dialog-input"
            />
          ) : (
            <Input
              ref={fieldRef as RefObject<HTMLInputElement>}
              type="text"
              value={value}
              placeholder={placeholder}
              disabled={loading}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              data-testid="prompt-dialog-input"
            />
          )}
        </Field>
      </div>
    </Modal>
  );
}
