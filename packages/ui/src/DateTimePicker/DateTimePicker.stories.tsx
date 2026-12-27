import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { DateTimePicker, type DateTimeInputState } from "./DateTimePicker";
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

/** O campo é controlado: cada story usa um estado local e mostra, embaixo, o que o pai receberia (valor + estado). */
function Playground(props: { initial?: string; withTime?: boolean; max?: string; min?: string; errorMessages?: Record<string, string> }) {
  const [value, setValue] = useState(props.initial ?? "");
  const [state, setState] = useState<DateTimeInputState>(props.initial ? "valid" : "empty");
  return (
    <div className="flex w-72 flex-col gap-2">
      <DateTimePicker
        aria-label="Quando entrou"
        value={value}
        withTime={props.withTime}
        min={props.min}
        max={props.max}
        errorMessages={props.errorMessages}
        onChange={(v, s) => {
          setValue(v);
          setState(s);
        }}
      />
      <p className="text-[11px] text-muted-foreground" data-testid="received">
        valor: <code>{value || "(vazio)"}</code> · estado: <code>{state}</code>
      </p>
    </div>
  );
}

const meta: Meta<typeof DateTimePicker> = {
  title: "Inputs/DateTimePicker",
  component: DateTimePicker,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Data e hora que se DIGITA (máscara `DD/MM/AAAA HH:mm`) e se escolhe num calendário (botão à direita). Só aceita data que EXISTE: 31/02 é recusado, nunca corrigido. `onChange(value, state)`: `value` só vem preenchido em `valid`; trate `incomplete` e `invalid` como erro (bloqueie o envio), nunca como vazio.",
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof DateTimePicker>;

export const Empty: Story = {
  render: () => <Playground />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByLabelText("Quando entrou"), "150320261430");
    await expect(c.getByLabelText("Quando entrou")).toHaveValue("15/03/2026 14:30");
    await expect(c.getByTestId("received")).toHaveTextContent("2026-03-15T14:30");
    await expect(c.getByTestId("received")).toHaveTextContent("valid");
  },
};

export const WithValue: Story = { render: () => <Playground initial="2026-09-21T14:30" /> };

export const DateOnly: Story = {
  render: () => <Playground withTime={false} initial="2026-09-21" />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("Quando entrou")).toHaveValue("21/09/2026");
  },
};

export const RejectsDatesThatDoNotExist: Story = {
  render: () => <Playground />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const field = c.getByLabelText("Quando entrou");
    await userEvent.type(field, "310220261000"); // 31/02
    await expect(c.getByRole("alert")).toHaveTextContent("Essa data não existe.");
    await expect(c.getByTestId("received")).toHaveTextContent("invalid");
    await userEvent.clear(field);
    await userEvent.type(field, "150320262500"); // 25:00
    await expect(c.getByRole("alert")).toHaveTextContent("Hora inválida");
  },
};

export const EasyToErase: Story = {
  render: () => <Playground initial="2026-03-15T14:30" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const field = c.getByLabelText("Quando entrou");
    await userEvent.type(field, "{backspace}");
    await expect(field).toHaveValue("15/03/2026 14:3");
    await expect(c.getByTestId("received")).toHaveTextContent("incomplete");
    await userEvent.clear(field);
    await expect(field).toHaveValue("");
    await expect(c.getByTestId("received")).toHaveTextContent("empty");
  },
};

export const WithMaxInThePast: Story = {
  render: () => <Playground max="2026-09-21T15:00" errorMessages={{ max: "A data e hora estão no futuro." }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByLabelText("Quando entrou"), "220920261000");
    await expect(c.getByRole("alert")).toHaveTextContent("A data e hora estão no futuro.");
  },
};

export const PickingInTheCalendar: Story = {
  render: () => <Playground initial="2026-09-21T14:30" />,
  play: async ({ canvasElement, canvas }) => {
    void canvasElement;
    await userEvent.click(canvas.getByRole("button", { name: "Abrir calendário" }));
    const day = await within(document.body).findByRole("gridcell", { name: "5 de Setembro de 2026" });
    await userEvent.click(day);
    await expect(canvas.getByLabelText("Quando entrou")).toHaveValue("05/09/2026 14:30");
  },
};

/** Campos grudados nos QUATRO cantos da tela: o calendário tem que abrir sempre inteiro dentro da janela (vira, desliza ou encolhe). */
function Corners() {
  const [values, setValues] = useState<Record<string, string>>({});
  const spots: { id: string; className: string }[] = [
    { id: "topo-esquerda", className: "left-2 top-2" },
    { id: "topo-direita", className: "right-2 top-2" },
    { id: "base-esquerda", className: "bottom-2 left-2" },
    { id: "base-direita", className: "bottom-2 right-2" },
  ];
  return (
    <>
      {spots.map((spot) => (
        <div key={spot.id} className={`fixed w-52 ${spot.className}`}>
          <DateTimePicker
            aria-label={spot.id}
            value={values[spot.id] ?? ""}
            onChange={(v) => setValues((cur) => ({ ...cur, [spot.id]: v }))}
          />
        </div>
      ))}
    </>
  );
}

export const StaysInsideTheScreenInEveryCorner: Story = {
  parameters: { layout: "fullscreen" },
  render: () => <Corners />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const id of ["topo-esquerda", "topo-direita", "base-esquerda", "base-direita"]) {
      const field = canvas.getByLabelText(id);
      const button = field.parentElement!.querySelector<HTMLButtonElement>('button[aria-label="Abrir calendário"]')!;
      await userEvent.click(button);
      const calendar = await within(document.body).findByTestId("datetime-calendar");
      const panel = calendar.parentElement!.getBoundingClientRect();
      await expect(panel.left).toBeGreaterThanOrEqual(0);
      await expect(panel.top).toBeGreaterThanOrEqual(0);
      await expect(panel.right).toBeLessThanOrEqual(window.innerWidth);
      await expect(panel.bottom).toBeLessThanOrEqual(window.innerHeight);
      await userEvent.keyboard("{Escape}");
    }
  },
};

/** Campo fechado (vazio, preenchido, só data), claro e escuro lado a lado. O calendário aberto vive num portal e pega o tema da barra do Storybook — troque lá pra vê-lo no outro modo. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex w-64 flex-col gap-2">
        <DateTimePicker aria-label="vazio" value="" onChange={() => {}} />
        <DateTimePicker aria-label="preenchido" value="2026-09-18T10:30" onChange={() => {}} />
        <DateTimePicker aria-label="só data" withTime={false} value="2026-09-18" onChange={() => {}} />
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
