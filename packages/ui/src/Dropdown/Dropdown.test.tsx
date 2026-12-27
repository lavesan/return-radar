import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Dropdown } from "./Dropdown";

describe("Dropdown", () => {
  it("fica fechado até clicar no trigger, e o conteúdo aparece depois", async () => {
    render(
      <Dropdown trigger={<button type="button">Abrir</button>}>
        <p>conteúdo do menu</p>
      </Dropdown>,
    );
    expect(screen.queryByText("conteúdo do menu")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
    expect(await screen.findByText("conteúdo do menu")).toBeVisible();
  });

  it("modo controlado: avisa o pai quando abre/fecha, sem decidir sozinho", async () => {
    const onOpenChange = vi.fn();
    render(
      <Dropdown trigger={<button type="button">Abrir</button>} open={false} onOpenChange={onOpenChange}>
        <p>conteúdo</p>
      </Dropdown>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    // Controlado: como `open` continua `false` (o pai não reagiu), o conteúdo não aparece sozinho.
    expect(screen.queryByText("conteúdo")).not.toBeInTheDocument();
  });
});
