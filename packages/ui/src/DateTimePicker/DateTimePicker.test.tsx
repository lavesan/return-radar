import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { DateTimePicker, type DateTimePickerProps } from "./DateTimePicker";

// Origem: Valdery, 21/09/2026 — "o campo devia estar tranquilo de ser utilizado [...] digitar a data e hora, tendo certeza que o dia,
// mês e ano digitado são reais [...] se o cara quiser apagar, ele apaga tranquilamente".
function Harness(props: Partial<DateTimePickerProps> & { onChangeSpy?: (v: string, s: string) => void; initial?: string }) {
  const [value, setValue] = useState(props.initial ?? "");
  return (
    <DateTimePicker
      aria-label="Quando entrou"
      {...props}
      value={value}
      onChange={(v, s) => {
        setValue(v);
        props.onChangeSpy?.(v, s);
      }}
    />
  );
}
const field = () => screen.getByLabelText("Quando entrou") as HTMLInputElement;

describe("DateTimePicker — digitação", () => {
  it("digitar só os dígitos monta a máscara e entrega o valor local quando completo e real", async () => {
    const spy = vi.fn();
    render(<Harness onChangeSpy={spy} />);
    await userEvent.type(field(), "150320261430");
    expect(field()).toHaveValue("15/03/2026 14:30");
    expect(spy).toHaveBeenLastCalledWith("2026-03-15T14:30", "valid");
  });

  it("enquanto incompleto não entrega valor (nunca um pedaço de data)", async () => {
    const spy = vi.fn();
    render(<Harness onChangeSpy={spy} />);
    await userEvent.type(field(), "1503");
    expect(spy).toHaveBeenLastCalledWith("", "incomplete");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument(); // sem gritar no meio da digitação
  });

  it("data que NÃO existe é recusada com mensagem e não é 'corrigida' (31/02, 29/02 de ano comum, mês 13, hora 25)", async () => {
    const spy = vi.fn();
    render(<Harness onChangeSpy={spy} />);
    for (const [typed, message] of [
      ["310220261000", "Essa data não existe."],
      ["290220261000", "Essa data não existe."],
      ["151320261000", "Essa data não existe."],
      ["150320262500", "Hora inválida (use 00:00 a 23:59)."],
    ] as const) {
      await userEvent.clear(field());
      await userEvent.type(field(), typed);
      expect(screen.getByRole("alert")).toHaveTextContent(message);
      expect(field()).toHaveAttribute("aria-invalid", "true");
      expect(spy).toHaveBeenLastCalledWith("", "invalid");
    }
  });

  it("29/02 de ano bissexto é aceito", async () => {
    const spy = vi.fn();
    render(<Harness onChangeSpy={spy} />);
    await userEvent.type(field(), "290220241000");
    expect(spy).toHaveBeenLastCalledWith("2024-02-29T10:00", "valid");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("apagar é tranquilo: backspace tira um dígito por vez (inclusive o separador) e limpar tudo volta a 'vazio'", async () => {
    const spy = vi.fn();
    render(<Harness initial="2026-03-15T14:30" onChangeSpy={spy} />);
    expect(field()).toHaveValue("15/03/2026 14:30");
    await userEvent.type(field(), "{backspace}");
    expect(field()).toHaveValue("15/03/2026 14:3");
    expect(spy).toHaveBeenLastCalledWith("", "incomplete");
    await userEvent.type(field(), "{backspace}{backspace}");
    expect(field()).toHaveValue("15/03/2026 1"); // um dígito por vez; os dois-pontos somem sozinhos
    await userEvent.type(field(), "{backspace}");
    expect(field()).toHaveValue("15/03/2026"); // o espaço não trava o apagar
    await userEvent.clear(field());
    expect(field()).toHaveValue("");
    expect(spy).toHaveBeenLastCalledWith("", "empty");
  });

  it("colar uma data já formatada ou com outros separadores funciona", async () => {
    const spy = vi.fn();
    render(<Harness onChangeSpy={spy} />);
    await userEvent.click(field());
    await userEvent.paste("15-03-2026 14h30");
    expect(field()).toHaveValue("15/03/2026 14:30");
    expect(spy).toHaveBeenLastCalledWith("2026-03-15T14:30", "valid");
  });

  it("incompleto só reclama depois que sai do campo", async () => {
    render(<Harness />);
    await userEvent.type(field(), "15032026");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole("alert")).toHaveTextContent("Complete a data e a hora.");
  });

  it("max: data depois do limite é inválida, com a mensagem que o chamador escolheu", async () => {
    const spy = vi.fn();
    render(<Harness max="2026-09-21T15:00" errorMessages={{ max: "A data e hora estão no futuro." }} onChangeSpy={spy} />);
    await userEvent.type(field(), "210920261501");
    expect(screen.getByRole("alert")).toHaveTextContent("A data e hora estão no futuro.");
    expect(spy).toHaveBeenLastCalledWith("", "invalid");
    await userEvent.clear(field());
    await userEvent.type(field(), "210920261459");
    expect(spy).toHaveBeenLastCalledWith("2026-09-21T14:59", "valid");
  });

  it("min: data antes do limite é inválida", async () => {
    render(<Harness min="2026-01-01" />);
    await userEvent.type(field(), "311220251000");
    expect(screen.getByRole("alert")).toHaveTextContent("Data antes do permitido.");
  });

  it("valor trocado por fora (o pai limpa o formulário) atualiza o texto", async () => {
    function Wrapper() {
      const [value, setValue] = useState("2026-03-15T14:30");
      return (
        <>
          <DateTimePicker aria-label="Quando entrou" value={value} onChange={(v) => setValue(v)} />
          <button type="button" onClick={() => setValue("")}>
            limpar por fora
          </button>
        </>
      );
    }
    render(<Wrapper />);
    expect(field()).toHaveValue("15/03/2026 14:30");
    await userEvent.click(screen.getByText("limpar por fora"));
    expect(field()).toHaveValue("");
  });

  it("withTime={false}: só data, 8 dígitos", async () => {
    const spy = vi.fn();
    render(<Harness withTime={false} onChangeSpy={spy} />);
    await userEvent.type(field(), "15032026");
    expect(field()).toHaveValue("15/03/2026");
    expect(spy).toHaveBeenLastCalledWith("2026-03-15", "valid");
  });

  it("desabilitado: não digita e o botão do calendário também fica desabilitado", () => {
    render(<Harness disabled />);
    expect(field()).toBeDisabled();
    expect(screen.getByRole("button", { name: "Abrir calendário", hidden: true })).toBeDisabled();
  });
});

/** Mês/Ano do calendário são o `Select` do app (redesign 22/10/2026): o botão tem `data-value`; a lista abre num portal. */
const monthYear = (name: "Mês" | "Ano") => screen.getByRole("combobox", { name });
async function pick(name: "Mês" | "Ano", value: string) {
  await userEvent.click(monthYear(name));
  const list = await screen.findByRole("listbox", { name });
  const option = list.querySelector(`[role="option"][data-value="${value}"]`);
  if (!option) throw new Error(`opção ${value} não encontrada em ${name}`);
  await userEvent.click(option);
}

describe("DateTimePicker — calendário", () => {
  it("abre só pelo botão (digitar não abre painel na frente) e mostra mês, ano, dias e hora", async () => {
    render(<Harness initial="2026-09-21T14:30" />);
    await userEvent.click(field());
    expect(screen.queryByTestId("datetime-calendar")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    expect(await screen.findByTestId("datetime-calendar")).toBeInTheDocument();
    expect(monthYear("Mês")).toHaveAttribute("data-value", "8");
    expect(monthYear("Ano")).toHaveAttribute("data-value", "2026");
    expect(screen.getByLabelText("Hora")).toHaveValue("14");
    expect(screen.getByLabelText("Minuto")).toHaveValue("30");
  });

  it("escolher um dia mantém a hora que já existe e escreve no campo", async () => {
    const spy = vi.fn();
    render(<Harness initial="2026-09-21T14:30" onChangeSpy={spy} />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await userEvent.click(await screen.findByRole("gridcell", { name: "5 de Setembro de 2026" }));
    expect(field()).toHaveValue("05/09/2026 14:30");
    expect(spy).toHaveBeenLastCalledWith("2026-09-05T14:30", "valid");
  });

  it("trocar mês e ano nos seletores e escolher um dia de outro ano", async () => {
    const spy = vi.fn();
    render(<Harness initial="2026-09-21T14:30" onChangeSpy={spy} />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await screen.findByTestId("datetime-calendar");
    await pick("Ano", "2024");
    await pick("Mês", "1"); // fevereiro
    await userEvent.click(screen.getByRole("gridcell", { name: "29 de Fevereiro de 2024" })); // bissexto existe no calendário
    expect(spy).toHaveBeenLastCalledWith("2024-02-29T14:30", "valid");
  });

  it("mês anterior e próximo", async () => {
    render(<Harness initial="2026-09-21T14:30" />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await userEvent.click(await screen.findByRole("button", { name: "Mês anterior" }));
    expect(monthYear("Mês")).toHaveAttribute("data-value", "7");
    await userEvent.click(screen.getByRole("button", { name: "Próximo mês" }));
    await userEvent.click(screen.getByRole("button", { name: "Próximo mês" }));
    expect(monthYear("Mês")).toHaveAttribute("data-value", "9");
  });

  it("dias depois do max ficam desabilitados", async () => {
    render(<Harness initial="2026-09-20T10:00" max="2026-09-21T15:00" />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    expect(await screen.findByRole("gridcell", { name: "21 de Setembro de 2026" })).toBeEnabled();
    expect(screen.getByRole("gridcell", { name: "22 de Setembro de 2026" })).toBeDisabled();
  });

  it("selectableDates: só os dias da lista ficam clicáveis, mesmo dentro de min/max", async () => {
    render(<Harness initial="2026-09-21T10:00" selectableDates={["2026-09-20", "2026-09-22"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    expect(await screen.findByRole("gridcell", { name: "20 de Setembro de 2026" })).toBeEnabled();
    expect(screen.getByRole("gridcell", { name: "21 de Setembro de 2026" })).toBeDisabled();
    expect(screen.getByRole("gridcell", { name: "22 de Setembro de 2026" })).toBeEnabled();
  });

  it("editar a hora no painel atualiza o campo (e recusa hora inválida)", async () => {
    const spy = vi.fn();
    render(<Harness initial="2026-09-21T14:30" onChangeSpy={spy} />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    const hour = await screen.findByLabelText("Hora");
    await userEvent.clear(hour);
    await userEvent.type(hour, "09");
    expect(field()).toHaveValue("21/09/2026 09:30");
    await userEvent.clear(hour);
    await userEvent.type(hour, "25");
    expect(field()).toHaveValue("21/09/2026 09:30"); // 25 não é aceito
  });

  it("'Agora' preenche com o momento atual e 'Limpar' esvazia o campo", async () => {
    const spy = vi.fn();
    render(<Harness onChangeSpy={spy} />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await userEvent.click(await screen.findByRole("button", { name: "Agora" }));
    expect(spy).toHaveBeenLastCalledWith(expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/), "valid");
    expect(field().value).not.toBe("");
    await userEvent.click(await screen.findByRole("button", { name: "Limpar" }));
    expect(field()).toHaveValue("");
    expect(spy).toHaveBeenLastCalledWith("", "empty");
    await waitFor(() => expect(screen.queryByTestId("datetime-calendar")).not.toBeInTheDocument());
  });

  it("'OK' fecha o painel; escolher um dia sem hora ainda usa a hora de agora", async () => {
    const spy = vi.fn();
    render(<Harness onChangeSpy={spy} />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    const today = new Date();
    const label = `${today.getDate()} de ${["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"][today.getMonth()]} de ${today.getFullYear()}`;
    await userEvent.click(await screen.findByRole("gridcell", { name: label }));
    expect(spy).toHaveBeenLastCalledWith(expect.stringMatching(/T\d{2}:\d{2}$/), "valid");
    await userEvent.click(screen.getByRole("button", { name: "OK" }));
    await waitFor(() => expect(screen.queryByTestId("datetime-calendar")).not.toBeInTheDocument());
  });

  it("withTime={false}: escolher o dia fecha o painel e não mostra hora", async () => {
    const spy = vi.fn();
    render(<Harness withTime={false} initial="2026-09-21" onChangeSpy={spy} />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    expect(screen.queryByLabelText("Hora")).not.toBeInTheDocument();
    await userEvent.click(await screen.findByRole("gridcell", { name: "10 de Setembro de 2026" }));
    expect(spy).toHaveBeenLastCalledWith("2026-09-10", "valid");
    await waitFor(() => expect(screen.queryByTestId("datetime-calendar")).not.toBeInTheDocument());
  });
});

// Origem: Valdery, 21/09/2026 — "ele dá fechar sempre que você clicar fora, independente de onde o date picker é utilizado".
describe("DateTimePicker — fecha ao clicar fora", () => {
  it("clicar fora do calendário fecha", async () => {
    render(
      <div>
        <Harness initial="2026-09-21T14:30" />
        <p>texto qualquer da tela</p>
      </div>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    expect(await screen.findByTestId("datetime-calendar")).toBeInTheDocument();
    await userEvent.click(screen.getByText("texto qualquer da tela"));
    await waitFor(() => expect(screen.queryByTestId("datetime-calendar")).not.toBeInTheDocument());
  });

  it("fecha mesmo quando um ANCESTRAL engole os eventos (modal com stopPropagation em pointerdown, mousedown e click)", async () => {
    const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
    render(
      <div onPointerDown={stop} onMouseDown={stop} onClick={stop}>
        <Harness initial="2026-09-21T14:30" />
        <p>texto dentro do modal</p>
      </div>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    expect(await screen.findByTestId("datetime-calendar")).toBeInTheDocument();
    await userEvent.click(screen.getByText("texto dentro do modal"));
    await waitFor(() => expect(screen.queryByTestId("datetime-calendar")).not.toBeInTheDocument());
  });

  it("clicar DENTRO do calendário não fecha; clicar no próprio campo (pra digitar) fecha o painel", async () => {
    render(<Harness initial="2026-09-21T14:30" />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await screen.findByTestId("datetime-calendar");
    await userEvent.click(monthYear("Ano"));
    expect(screen.getByTestId("datetime-calendar")).toBeInTheDocument();
    await userEvent.click(field());
    await waitFor(() => expect(screen.queryByTestId("datetime-calendar")).not.toBeInTheDocument());
  });

  it("o botão do calendário alterna: abre e fecha", async () => {
    render(<Harness initial="2026-09-21T14:30" />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    expect(await screen.findByTestId("datetime-calendar")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await waitFor(() => expect(screen.queryByTestId("datetime-calendar")).not.toBeInTheDocument());
  });
});
