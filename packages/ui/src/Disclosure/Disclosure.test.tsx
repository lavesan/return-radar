import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Disclosure } from "./Disclosure";

describe("Disclosure", () => {
  it("começa fechado por padrão; abre e fecha clicando no cabeçalho", async () => {
    render(<Disclosure summary="Itens disponíveis · 3">conteúdo</Disclosure>);
    const trigger = screen.getByRole("button", { name: /Itens disponíveis/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("conteúdo")).toBeInTheDocument(); // sempre no DOM (a animação é CSS, não montagem condicional)

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("defaultOpen=true começa aberto", () => {
    render(
      <Disclosure summary="Já aberto" defaultOpen>
        conteúdo
      </Disclosure>,
    );
    expect(screen.getByRole("button", { name: "Já aberto" })).toHaveAttribute("aria-expanded", "true");
  });

  it("o gatilho é um botão, nunca um checkbox", () => {
    render(<Disclosure summary="T">c</Disclosure>);
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "T" }).tagName).toBe("BUTTON");
  });

  it("modo controlado (`open`/`onOpenChange`) — pra persistir o estado fora do componente, ex.: query string", async () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <Disclosure summary="Controlado" open={open} onOpenChange={setOpen}>
          conteúdo
        </Disclosure>
      );
    }
    render(<Controlled />);
    const trigger = screen.getByRole("button", { name: "Controlado" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("variant section: título, descrição, contagem e ícone no cabeçalho, tudo no nome do botão", async () => {
    render(
      <Disclosure
        variant="section"
        summary="Arquivadas"
        description="Continuam salvas"
        badge={<span>3</span>}
        icon={<svg data-testid="ico" />}
      >
        <p>dentro</p>
      </Disclosure>,
    );
    const trigger = screen.getByRole("button", { name: /Arquivadas 3 Continuam salvas/ });
    expect(screen.getByTestId("ico")).toBeInTheDocument();
    expect(trigger.parentElement).toHaveClass("rounded-[var(--radius-card)]");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
});
