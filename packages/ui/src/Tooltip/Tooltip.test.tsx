import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tooltip } from "./Tooltip";

describe("Tooltip", () => {
  it("aparece ao passar o mouse e some ao tirar", async () => {
    render(
      <Tooltip label="Explicação">
        <button type="button">alvo</button>
      </Tooltip>,
    );
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    await userEvent.hover(screen.getByRole("button", { name: "alvo" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Explicação");
    await userEvent.unhover(screen.getByRole("button", { name: "alvo" }));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("aparece no foco do teclado e some ao sair", async () => {
    render(
      <Tooltip label="Explicação">
        <button type="button">alvo</button>
      </Tooltip>,
    );
    await userEvent.tab();
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await userEvent.tab();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("sem label renderiza só o filho", async () => {
    render(
      <Tooltip label="">
        <button type="button">alvo</button>
      </Tooltip>,
    );
    await userEvent.hover(screen.getByRole("button", { name: "alvo" }));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("wide e panel viram uma bolha larga que quebra linha", async () => {
    const { rerender } = render(
      <Tooltip label="x" wide>
        <button type="button">alvo</button>
      </Tooltip>,
    );
    await userEvent.hover(screen.getByRole("button", { name: "alvo" }));
    expect((await screen.findByRole("tooltip")).className).toMatch(/w-60/);
    rerender(
      <Tooltip label="x" panel>
        <button type="button">alvo</button>
      </Tooltip>,
    );
    await userEvent.hover(screen.getByRole("button", { name: "alvo" }));
    expect((await screen.findByRole("tooltip")).className).toMatch(/w-\[22rem\]/);
  });

  it("clicar no gatilho fecha a dica e o foco do clique não a reabre; foco pelo teclado abre", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip label="Ver a operação inteira">
        <button type="button">olho</button>
      </Tooltip>,
    );
    const btn = screen.getByRole("button", { name: "olho" });
    await user.hover(btn);
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    await user.click(btn);
    expect(screen.queryByRole("tooltip")).toBeNull();
    await user.tab();
    await user.tab({ shift: true });
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });
});
