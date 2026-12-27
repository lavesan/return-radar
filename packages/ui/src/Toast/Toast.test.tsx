import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Toast, ToastProvider, useToast } from "./Toast";

function Trigger({ tone, durationMs }: { tone?: "positive" | "negative" | "neutral" | "warning"; durationMs?: number | null }) {
  const { showToast } = useToast();
  return (
    <button onClick={() => showToast({ message: "Mensagem de teste", tone, durationMs })}>Disparar</button>
  );
}

describe("Toast (presentational)", () => {
  it("usa role=alert pro tom negativo (assertivo) e role=status pros outros (educado)", () => {
    render(<Toast tone="negative">erro</Toast>);
    expect(screen.getByRole("alert")).toHaveAttribute("aria-live", "assertive");
  });

  it("tom neutro usa role=status, aria-live polite", () => {
    render(<Toast tone="neutral">ok</Toast>);
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
  });

  it("sem onDismiss não mostra botão de fechar", () => {
    render(<Toast>sem dono</Toast>);
    expect(screen.queryByRole("button", { name: "Dismiss notice" })).not.toBeInTheDocument();
  });

  it("com onDismiss, o botão de fechar chama a função", async () => {
    const onDismiss = vi.fn();
    render(<Toast onDismiss={onDismiss}>com dono</Toast>);
    await userEvent.click(screen.getByRole("button", { name: "Dismiss notice" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("com durationMs, chama onDismiss sozinho depois do tempo (fake timers)", () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(
      <Toast onDismiss={onDismiss} durationMs={3000}>
        some sozinho
      </Toast>,
    );
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(3000));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("durationMs=null nunca chama onDismiss sozinho", () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(
      <Toast onDismiss={onDismiss} durationMs={null}>
        fica até fechar
      </Toast>,
    );
    act(() => vi.advanceTimersByTime(60_000));
    expect(onDismiss).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});

describe("ToastProvider / useToast", () => {
  it("showToast empilha um aviso visível; fechar tira só aquele", async () => {
    render(
      <ToastProvider>
        <Trigger tone="negative" durationMs={null} />
      </ToastProvider>,
    );
    expect(screen.queryByText("Mensagem de teste")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Disparar" }));
    expect(await screen.findByText("Mensagem de teste")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Dismiss notice" }));
    await waitFor(() => expect(screen.queryByText("Mensagem de teste")).not.toBeInTheDocument());
  });

  it("dois avisos empilham juntos, fechar um mantém o outro", async () => {
    render(
      <ToastProvider>
        <Trigger tone="negative" durationMs={null} />
      </ToastProvider>,
    );
    const trigger = screen.getByRole("button", { name: "Disparar" });
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    expect(await screen.findAllByText("Mensagem de teste")).toHaveLength(2);

    const [firstClose] = screen.getAllByRole("button", { name: "Dismiss notice" });
    await userEvent.click(firstClose!);
    await waitFor(() => expect(screen.getAllByText("Mensagem de teste")).toHaveLength(1));
  });

  it("useToast fora do ToastProvider lança erro claro", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    function Broken() {
      useToast();
      return null;
    }
    expect(() => render(<Broken />)).toThrow("useToast must be used within a ToastProvider");
    consoleError.mockRestore();
  });
});
