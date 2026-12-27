import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "../Input/Input";
import { Field } from "./Field";

describe("Field", () => {
  it("o rótulo dá o nome acessível ao controle de dentro", () => {
    render(
      <Field label="E-mail">
        <Input type="email" />
      </Field>,
    );
    expect(screen.getByLabelText("E-mail")).toBeInTheDocument();
  });

  it("mostra a dica, e o erro (role=alert) troca a dica", () => {
    const { rerender } = render(
      <Field label="Margem" hint="recomendada 3x">
        <Input />
      </Field>,
    );
    expect(screen.getByText("recomendada 3x")).toBeInTheDocument();
    rerender(
      <Field label="Margem" hint="recomendada 3x" error="Valor inválido">
        <Input invalid />
      </Field>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Valor inválido");
    expect(screen.queryByText("recomendada 3x")).not.toBeInTheDocument();
  });

  it("variant=caps deixa só o rótulo em maiúsculas (não o texto do campo)", () => {
    render(
      <Field label="Margem ($)" variant="caps">
        <Input defaultValue="abc" />
      </Field>,
    );
    expect(screen.getByText("Margem ($)")).toHaveClass("uppercase");
    expect(screen.getByLabelText("Margem ($)")).not.toHaveClass("uppercase");
  });
});
