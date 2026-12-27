import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("renders the title only", () => {
    render(<EmptyState title="Nada por aqui" />);
    expect(screen.getByText("Nada por aqui")).toBeInTheDocument();
  });

  it("renders icon, description and the next action", () => {
    render(
      <EmptyState
        icon={<svg data-testid="icon" />}
        title="Sem recibos"
        description="Adicione o primeiro."
        action={<button type="button">Adicionar</button>}
      />,
    );
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(screen.getByText("Adicione o primeiro.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Adicionar" })).toBeInTheDocument();
  });
});
