import { useRef, type ReactNode } from "react";
import { Button, type ButtonProps } from "../Button/Button";

export interface FilePickerProps extends Omit<ButtonProps, "onClick" | "type" | "children"> {
  /** Recebe os arquivos escolhidos (só quando há pelo menos um). */
  onFiles: (files: FileList) => void;
  accept?: string;
  multiple?: boolean;
  children: ReactNode;
}

/**
 * Botão "Anexar": um `Button` que abre o seletor de arquivos do navegador. O `<input type="file">` escondido mora AQUI —
 * ninguém precisa escrever um. Escolher o mesmo arquivo duas vezes funciona (o valor é limpo depois de cada escolha).
 */
export function FilePicker({ onFiles, accept, multiple, children, variant = "secondary", size = "sm", ...buttonProps }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        className="hidden"
        tabIndex={-1}
        aria-hidden
        data-testid="file-picker-input"
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <Button variant={variant} size={size} onClick={() => inputRef.current?.click()} {...buttonProps}>
        {children}
      </Button>
    </>
  );
}
