import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Drawer } from "./Drawer";

const base = { launcherLabel: "Assistente", launcherIcon: <svg data-testid="ico" />, onOpen: () => {} };

describe("Drawer", () => {
  it("a aba fica sempre visível e clicar nela pede pra abrir", async () => {
    const onOpen = vi.fn();
    render(
      <Drawer {...base} onOpen={onOpen} open={false} side="right" launcherTitle="Abrir assistente">
        <p>painel</p>
      </Drawer>,
    );
    const launcher = screen.getByRole("button", { name: "Assistente" });
    expect(launcher).toHaveAttribute("title", "Abrir assistente");
    await userEvent.click(launcher);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("ico")).toBeInTheDocument();
  });

  it("lado direito: painel fora da tela fechado e dentro aberto (translate-x)", () => {
    const { rerender } = render(
      <Drawer {...base} open={false} side="right">
        <p>painel</p>
      </Drawer>,
    );
    expect(screen.getByText("painel").parentElement).toHaveClass("translate-x-full");
    rerender(
      <Drawer {...base} open side="right">
        <p>painel</p>
      </Drawer>,
    );
    expect(screen.getByText("painel").parentElement).toHaveClass("translate-x-0");
  });

  it("lado direito com onClose: aberta, a aba acompanha o painel e fecha por ela (seta pra direita)", async () => {
    const onOpen = vi.fn();
    const onClose = vi.fn();
    const { rerender } = render(
      <Drawer {...base} onOpen={onOpen} onClose={onClose} open={false} side="right">
        <p>painel</p>
      </Drawer>,
    );
    const tab = screen.getByRole("button", { name: "Assistente" });
    expect(tab).toHaveAttribute("aria-expanded", "false");
    expect(tab.parentElement).toHaveClass("right-0");
    await userEvent.click(tab);
    expect(onOpen).toHaveBeenCalledTimes(1);
    rerender(
      <Drawer {...base} onOpen={onOpen} onClose={onClose} open side="right">
        <p>painel</p>
      </Drawer>,
    );
    const openTab = screen.getByRole("button", { name: "Assistente" });
    expect(openTab).toHaveAttribute("aria-expanded", "true");
    expect(openTab.parentElement).toHaveClass("right-[min(420px,100vw)]");
    await userEvent.click(openTab);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("dica rica no lugar do title nativo: aparece ao passar o mouse", async () => {
    render(
      <Drawer
        {...base}
        open={false}
        side="right"
        launcherTitle="Abrir assistente"
        launcherTooltip={<span>Assistente — pergunte qualquer coisa</span>}
      >
        <p>painel</p>
      </Drawer>,
    );
    const tab = screen.getByRole("button", { name: "Assistente" });
    expect(tab).not.toHaveAttribute("title");
    await userEvent.hover(tab);
    expect(await screen.findByText("Assistente — pergunte qualquer coisa")).toBeInTheDocument();
  });

  it("embaixo: a barra respeita o deslocamento acima da navegação inferior", () => {
    render(
      <Drawer {...base} open={false} side="bottom" bottomOffsetClassName="bottom-14">
        <p>painel</p>
      </Drawer>,
    );
    expect(screen.getByRole("button", { name: "Assistente" }).parentElement).toHaveClass("bottom-14");
  });

  it("embaixo: barra no rodapé e folha que sobe (translate-y, 75% da altura)", () => {
    const { rerender } = render(
      <Drawer {...base} open={false} side="bottom">
        <p>painel</p>
      </Drawer>,
    );
    expect(screen.getByText("painel").parentElement).toHaveClass("translate-y-full", "h-[75vh]");
    rerender(
      <Drawer {...base} open side="bottom">
        <p>painel</p>
      </Drawer>,
    );
    expect(screen.getByText("painel").parentElement).toHaveClass("translate-y-0");
  });

  it("closeOnOutsideClick: clique fora fecha; dentro do painel, na aba ou num diálogo aberto dele, não", async () => {
    const onClose = vi.fn();
    render(
      <div>
        <p>página</p>
        <div role="dialog">diálogo aberto do chat</div>
        <Drawer open onOpen={() => {}} onClose={onClose} side="right" launcherLabel="Assistente" launcherIcon={null} closeOnOutsideClick>
          <p>dentro do chat</p>
        </Drawer>
      </div>,
    );
    await userEvent.click(screen.getByText("dentro do chat"));
    await userEvent.click(screen.getByText("diálogo aberto do chat"));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByText("página"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("sem closeOnOutsideClick, clique fora não fecha", async () => {
    const onClose = vi.fn();
    render(
      <div>
        <p>página</p>
        <Drawer open onOpen={() => {}} onClose={onClose} side="bottom" launcherLabel="Assistente" launcherIcon={null}>
          <p>dentro</p>
        </Drawer>
      </div>,
    );
    await userEvent.click(screen.getByText("página"));
    expect(onClose).not.toHaveBeenCalled();
  });
});
