import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FilePicker } from "./FilePicker";

const file = (name: string) => new File(["x"], name, { type: "text/plain" });

describe("FilePicker", () => {
  it("o botão abre o seletor (clica no input escondido)", async () => {
    render(<FilePicker onFiles={() => {}}>Anexar</FilePicker>);
    const input = screen.getByTestId("file-picker-input") as HTMLInputElement;
    const click = vi.spyOn(input, "click");
    await userEvent.click(screen.getByRole("button", { name: "Anexar" }));
    expect(click).toHaveBeenCalledTimes(1);
  });

  it("entrega os arquivos escolhidos e limpa o valor (dá pra escolher o mesmo de novo)", () => {
    const onFiles = vi.fn();
    render(<FilePicker onFiles={onFiles} multiple accept="image/*">Anexar</FilePicker>);
    const input = screen.getByTestId("file-picker-input") as HTMLInputElement;
    expect(input).toHaveAttribute("accept", "image/*");
    expect(input.multiple).toBe(true);
    fireEvent.change(input, { target: { files: [file("a.txt"), file("b.txt")] } });
    expect(onFiles).toHaveBeenCalledTimes(1);
    expect(onFiles.mock.calls[0]![0]).toHaveLength(2);
    expect(input.value).toBe("");
  });

  it("nenhum arquivo escolhido não dispara; desabilitado não abre", async () => {
    const onFiles = vi.fn();
    render(<FilePicker onFiles={onFiles} disabled>Anexar</FilePicker>);
    const input = screen.getByTestId("file-picker-input") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [] } });
    expect(onFiles).not.toHaveBeenCalled();
    const click = vi.spyOn(input, "click");
    await userEvent.click(screen.getByRole("button", { name: "Anexar" }));
    expect(click).not.toHaveBeenCalled();
  });
});
