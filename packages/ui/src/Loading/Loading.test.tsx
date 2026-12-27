import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Loading } from "./Loading";

describe("Loading", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("é um status acessível, polite, com 'Carregando' como nome padrão", () => {
    render(<Loading delayMs={0} />);
    const status = screen.getByRole("status", { name: "Carregando" });
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveAttribute("data-size", "md");
  });

  it("o `label` aparece abaixo e vira o nome acessível", () => {
    render(<Loading delayMs={0} label="Carregando save points…" />);
    expect(screen.getByRole("status", { name: "Carregando save points…" })).toBeInTheDocument();
    expect(screen.getByText("Carregando save points…")).toBeInTheDocument();
  });

  it("só aparece depois do `delayMs` (padrão 150ms); antes disso o bloco reserva a altura sem anunciar nada", () => {
    render(<Loading />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByTestId("loading-pending")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(149));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByTestId("loading-pending")).not.toBeInTheDocument();
  });

  it("desmontar antes do atraso não dispara nada (timer limpo)", () => {
    const { unmount } = render(<Loading />);
    unmount();
    expect(() => act(() => vi.advanceTimersByTime(500))).not.toThrow();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("`fill=\"inline\"` não reserva espaço antes do atraso e não ocupa a largura toda depois", () => {
    const { container } = render(<Loading fill="inline" size="sm" />);
    expect(container.firstChild).toBeNull();
    act(() => vi.advanceTimersByTime(150));
    const status = screen.getByRole("status");
    expect(status.className).toContain("inline-flex");
    expect(status.className).not.toContain("w-full");
    expect(status).toHaveAttribute("data-size", "sm");
  });

  it("`fill=\"block\"` (padrão) centraliza e ocupa a largura do bloco; o spinner gira e respeita reduced-motion", () => {
    render(<Loading delayMs={0} size="lg" />);
    const status = screen.getByRole("status");
    expect(status.className).toContain("w-full");
    expect(status.className).toContain("justify-center");
    const spinner = status.querySelector("span[aria-hidden]");
    expect(spinner?.className).toContain("animate-spin");
    expect(spinner?.className).toContain("motion-reduce:animate-pulse");
    expect(spinner?.className).toContain("h-12");
  });
});
