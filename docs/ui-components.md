# Catálogo de componentes (`@repo/ui`) — para agentes e para pessoas

**Leia isto ANTES de escrever qualquer campo, botão, painel ou cartão no `apps/web`.** O app tem UM componente para cada peça de interface que se repete; escrever um `<input>`, um `<textarea>` ou um seletor de data "só desta vez" é exatamente o que deixa a aplicação inconsistente. Regras curtas, catálogo e procedimento abaixo. Mantenha este arquivo **na mesma mudança** que adiciona, renomeia, move ou altera um componente (uma linha desatualizada aqui engana o próximo agente).

## Ver os componentes (Storybook)

```bash
pnpm storybook          # http://localhost:6006 — todos os componentes; cada um tem uma story `LightAndDark` (claro e escuro LADO A LADO) + a11y
pnpm build-storybook    # versão estática, prova que todas as stories renderizam
pnpm test:stories       # CADA story vira um teste num Chromium de verdade; a `play` function é o teste de interação
pnpm --filter @repo/ui test:unit    # os `*.test.tsx` (React Testing Library, jsdom) — rápido
pnpm --filter @repo/ui test         # as duas camadas
```

### Cada componente aparece no claro E no escuro, lado a lado

Toda pasta de componente tem uma story **`LightAndDark`** que mostra o mesmo componente, ao mesmo tempo, num painel **claro** e num painel **escuro** (independente do botão de tema da barra do Storybook). É assim que se vê, de relance, se uma cor, borda ou contraste quebrou num dos modos.

```tsx
import { ThemeComparison } from "../storybook/ThemeComparison";
import { expectLightAndDark } from "../storybook/expectLightAndDark";

/** Claro e escuro lado a lado — [os estados que importam]. */
export const LightAndDark: Story = {
  render: () => (
    <ThemeComparison>
      <div className="flex flex-col gap-2">
        <Checkbox>Desmarcada</Checkbox>
        <Checkbox defaultChecked>Marcada</Checkbox>
        <Checkbox disabled>Desabilitada</Checkbox>
      </div>
    </ThemeComparison>
  ),
  play: ({ canvasElement }) => expectLightAndDark(canvasElement),
};
```

- **Como funciona:** `ThemeComparison` (`packages/ui/src/storybook/`) renderiza os filhos duas vezes, cada uma num painel com a classe `light` / `dark`. Os tokens de cor (`packages/config/tailwind/tokens.css`) são variáveis CSS: `:root, .light` declara as do claro e `.dark` as do escuro, então cada painel pega as suas mesmo dentro de uma página no outro tema. `stacked` empilha os painéis (componentes largos: modal, cartão, tabela); `label` põe um título.
- **O `play` não é enfeite:** `expectLightAndDark` confere que os dois painéis existem, que os fundos são diferentes e que o claro é mais claro que o escuro. Sem isso um painel "claro" que herdou o escuro da página passaria batido e a story mentiria.
- **Nunca** ponha `play` de interação dentro de uma story que usa `ThemeComparison` (os elementos aparecem duas vezes e `getBy…` acha dois). Comportamento = stories separadas, com `args`; aparência = `LightAndDark`.
- **Limite conhecido:** o que o Radix renderiza num portal (calendário do `DateTimePicker`, `Tooltip`) sai do painel e pega o tema da barra do Storybook. Mostre o estado fechado no `LightAndDark` e troque o tema na barra pra ver o aberto.
- **Isso é verificado por máquina:** `packages/ui/src/storybook/component-conventions.test.ts` falha se uma pasta de componente não tiver story com `play`, story `LightAndDark`, teste RTL, export no `index.ts` e linha neste catálogo.
- **Componente novo sem `LightAndDark` não está pronto** — é parte da definição, como a story com `play` e o teste. Única exceção: `ThemeToggle`, que troca o tema do documento inteiro (não cabe num painel).

## Procedimento: usar, estender ou criar

1. **Já existe um componente que cobre o caso?** Use-o. Abra a story dele (`pnpm storybook`) pra conferir que a variante que você precisa existe antes de assumir que não existe.
2. **Existe um parecido, mas falta uma variante?** Estenda (uma prop nova, uma variante) — nunca crie um segundo componente que renderiza quase a mesma coisa.
3. **É um padrão novo e vai se repetir** (já existe um segundo uso, ou claramente vai existir)? Crie em `packages/ui/src/<Nome>/`, na MESMA mudança:
   - `<Nome>.tsx` (apresentacional: sem buscar dados, sem regra de negócio; cores só por token semântico);
   - `<Nome>.stories.tsx` — estados e variantes, **pelo menos uma `play` function** com a interação real (digitar, clicar, teclado; importe `expect`, `userEvent`, `within`, `fn` de `storybook/test`) **e a story `LightAndDark`** (claro e escuro lado a lado, ver acima);
   - `<Nome>.test.tsx` — React Testing Library (jsdom): callbacks, estados, acessibilidade, casos de borda;
   - regras puras (máscara, validação, contas) em `*.helpers.ts` com `*.test.ts` próprio;
   - exportar em `packages/ui/src/index.ts`;
   - **uma linha na tabela abaixo**.
4. **É único e não vai se repetir?** Aí pode ficar local em `apps/web/src/modules/<feature>/components/`. Mas campo de formulário NUNCA é "único": use `Input`, `Textarea`, `Select`, `DateTimePicker`, `Checkbox`, `Switch`, `SearchInput`.

Referência de como isso é feito bem, em outro projeto do time: `../adjustment-dashboard/packages/ui` (stories com `play`, testes por componente, catálogo em `docs/ui-components.md`, componente `DatePicker`).

## Regras de ouro

- **Data e hora: sempre `DateTimePicker`.** Nunca `<input type="date">` / `type="datetime-local"`. Ele se digita (máscara), se apaga sem drama, só aceita data que existe e tem calendário.
- **Quem usa `DateTimePicker` trata o `state`.** `onChange(value, state)`: `value` só vem preenchido em `valid`. `empty` pode significar "agora"/"sem data"; `incomplete` e `invalid` **nunca** — bloqueie o envio, senão uma data pela metade vira "sem data" sem o operador perceber.
- **Texto de uma linha: `Input`. Várias linhas: `Textarea`. Escolha numa lista: `Select`.** Não copie as classes de borda/foco pra um `<input>` solto.
- **Rótulo + campo: `Field`** (o `<label>` envolve o controle, então o texto vira o nome acessível). Não monte `<label className="flex flex-col…">` à mão.
- **Busca / filtro / autocomplete: `SearchInput`** (lupa + texto numa caixa; `role="combobox"`, `onKeyDown`, `ref` vão pro `<input>`).
- **Marcar/desmarcar: `Checkbox`** (texto ao lado é o nome acessível). **Liga/desliga: `Switch`** (`role="switch"`, controlado; quem chama decide se pede confirmação antes de ligar).
- **Botão com texto: `Button`** (`primary`/`secondary`/`ghost`/`danger`/`link`/`subtle`, `loading`, `icon`; `type="button"` por padrão). **Pílula liga/desliga (filtro, aba, motivo): `Chip`.** **Linha clicável inteira / cabeçalho recolhível: `ListButton`.** **Anexar arquivo: `FilePicker`** (nunca um `<input type="file">` seu). **Diálogo: `Modal`** (nunca um overlay `fixed inset-0` próprio); **painel deslizante: `Drawer`**.
- **Botão só com ícone: `IconButton`** (tem tooltip e nome acessível). Explicação ao passar o mouse: `Tooltip`.
- **Cores só por token semântico** (`bg-background`, `text-foreground`, `border-border`, `text-negative`…), nunca cor crua nem `dark:`.
- **Nunca `stopPropagation` num painel de modal** (`onClick={(e) => e.stopPropagation()}` no diálogo): ele engole o clique que os popovers de dentro usam pra fechar. O fundo escuro fecha só quando `e.target === e.currentTarget`.
- **Popover/menu ancorado**: use o Radix Popover como o `DateTimePicker` (já é dependência do `@repo/ui`); painéis flutuantes dentro de um modal precisam de `z-[80]` ou mais e não podem ser cortados pelo `overflow` do modal (por isso vão num portal). O `Escape` que fecha um popover chama `preventDefault()`, e os modais do app ignoram `Escape` já tratado (`!e.defaultPrevented`).

## Receitas — "já existe, use assim"

```tsx
import { Button, Checkbox, Chip, DateTimePicker, Field, FilePicker, IconButton, Input, ListButton, Modal, SearchInput, Switch, Textarea } from "@repo/ui";

// Formulário: Field envolve o controle (rótulo = nome acessível). Erro/dica ficam junto do campo.
<Field label="E-mail"><Input type="email" size="lg" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
<Field label="Margem ($)" variant="caps" hint="recomendada 3x"><Input type="number" inputMode="decimal" className="tabular-nums" /></Field>
<Button type="submit" loading={pending} className="w-full">Entrar</Button>

// Data e hora — trate o `state`: só `valid` traz valor; `incomplete`/`invalid` BLOQUEIAM o envio.
const [when, setWhen] = useState(""); const [whenState, setWhenState] = useState<DateTimeInputState>("empty");
<DateTimePicker aria-label="Quando entrou" value={when} max={nowLocal} onChange={(v, s) => { setWhen(v); setWhenState(s); }} />
<Button disabled={whenState === "incomplete" || whenState === "invalid"}>Salvar</Button>

// Busca com autocomplete (o `ref`, `role`, `onKeyDown`… vão pro <input>; `trailing` = botão "limpar" dentro da caixa).
<SearchInput ref={inputRef} aria-label="Buscar moeda" role="combobox" aria-expanded={open} value={q} onChange={...} onKeyDown={...} />

// Marcar e ligar/desligar
<Checkbox size="sm" checked={showHistory} onChange={(e) => setShowHistory(e.target.checked)}>Ver histórico</Checkbox>
<Checkbox boxSide="end" checked={row.enabled} onChange={...}>{row.symbol}</Checkbox>  {/* texto à esquerda, caixa no fim */}
<Switch aria-label="Borda de Bollinger" checked={on} onCheckedChange={(next) => (next ? askConfirmation() : turnOff())} />

// Várias linhas (caixa de chat: altura fixa)
<Textarea resize="none" rows={2} value={message} onChange={...} />

// Botões: texto = Button; ícone = IconButton (toggle: pressed); pílula liga/desliga = Chip; linha inteira clicável = ListButton
<Button variant="secondary" size="sm" icon={<Receipt size={13} aria-hidden />} onClick={openCosts}>Custos de IA</Button>
<Button variant="subtle" size="inline" onClick={edit}>corrigir</Button>              {/* link discreto no meio da frase */}
<IconButton label="Entrei" tooltip="Registra que você entrou…" tooltipWide shape="circle" size="xs" pressed={latest === "ENTROU"} pressedTone="positive" icon={<Check size={13} />} onClick={…} />
<Chip selected={days === 30} onClick={() => setDays(30)}>30 dias</Chip>          {/* role="tab" + shape="rounded" para abas */}
<ListButton role="option" aria-selected={i === active} active={i === active} onClick={() => pick(r)}>…</ListButton>
<ListButton density="md" aria-expanded={open} onClick={toggle}>Histórico <ChevronDown size={14} /></ListButton>
<FilePicker multiple accept="image/*,application/pdf" icon={<Paperclip size={12} aria-hidden />} onFiles={(files) => addFiles(files)}>Anexar</FilePicker>

// Diálogo — o painel tem role="dialog"; o fundo é `presentation`. Rodapé é o chamador que monta, com `Button`.
<Modal open={open} onClose={close} title="Registrar entrada" subtitle="…" size="sm" icon={<Sparkles size={15} aria-hidden />}>
  <Field label="Preço de entrada"><Input type="number" step="any" /></Field>
  <div className="mt-3 flex justify-end gap-2"><Button variant="ghost" onClick={close}>Cancelar</Button><Button onClick={save}>Salvar</Button></div>
</Modal>
```

## Componentes

| Componente | Story | O que é |
|---|---|---|
| `Button` | `Button/Button.stories.tsx` | **Botão com texto.** `variant` `primary`/`secondary`/`ghost`/`danger`/`link` (azul, sublinha no hover)/`subtle` (discreto, pontilhado), `size` `xs`/`sm`/`md`/`inline` (`inline` = sem altura/padding, herda o texto ao redor), `loading` (spinner + desabilita + `aria-busy`, sem pular de tamanho), `icon`. `type="button"` por padrão — passe `type="submit"` quando for o caso. |
| `Chip` | `Chip/Chip.stories.tsx` | **Pílula liga/desliga:** filtros, abas, motivos rápidos, opções curtas. `selected` → `aria-pressed` (ou `aria-selected` com `role="tab"`), `tone` `accent`/`warning`, `size` `xs`/`sm`/`md`, `shape` `pill`/`rounded`, `icon`. Para UMA escolha entre poucas opções lado a lado, prefira `SegmentedControl`. |
| `Checkbox` | `Checkbox/Checkbox.stories.tsx` | **Caixa de marcar.** O `<input type="checkbox">` real fica por cima da caixa (invisível), então clique, teclado, foco e `getByRole("checkbox")` acertam o controle de verdade. Texto ao lado = nome acessível e alvo de clique. `size` `sm`/`md`, `boxSide="end"` (texto à esquerda, caixa no fim), `fullWidth`, controlado ou `defaultChecked`. |
| `DateTimePicker` | `DateTimePicker/DateTimePicker.stories.tsx` | **Data e hora.** Campo digitável (`DD/MM/AAAA HH:mm`, só dígitos importam) + calendário (Radix Popover, aberto só pelo botão) com mês/ano, hora, "Agora", "Limpar". Recusa data que não existe (31/02, 29/02 de ano comum) e fora de `min`/`max`, com mensagem (`errorMessages` troca o texto). `withTime={false}` = só data. `onChange(value, state)` — ver "Regras de ouro". Regras puras em `date-time.helpers.ts`. **Fecha ao clicar/tocar fora**, sempre e em qualquer tela (ouvinte de captura no documento: nenhum `stopPropagation` de modal o impede; só o botão do calendário e o próprio painel contam como "dentro"). **Sempre dentro da tela**: vira pro lado com espaço, desliza pra dentro e, se nem assim couber (celular deitado, tela baixa), encolhe até o espaço disponível e rola por dentro (`max-h`/`max-w` das variáveis do Radix). Testado nos quatro cantos (story) e em celular/tela baixa (Playwright). |
| `Drawer` | `Drawer/Drawer.stories.tsx` | **Painel que desliza sobre a página** (o chat da Lumi): aba fixa na borda (`side="right"`, painel de 380px) ou barra no rodapé (`side="bottom"`, folha de 75% da altura). Não é diálogo — não trava a página (para isso, `Modal`). O conteúdo/cabeçalho é do chamador. |
| `Field` | `Field/Field.stories.tsx` | Rótulo + campo (`<label>` envolve o controle). `variant` `plain`/`caps` (rótulo pequeno em maiúsculas p/ grades densas — só o rótulo, não o texto do campo), `hint`, `error` (`role="alert"`). |
| `FilePicker` | `FilePicker/FilePicker.stories.tsx` | **"Anexar":** um `Button` que abre o seletor de arquivos; o `<input type="file">` escondido mora dentro. `onFiles(FileList)`, `accept`, `multiple`; escolher o mesmo arquivo de novo funciona. |
| `IconButton` | `IconButton/IconButton.stories.tsx` | Botão só com ícone: área de clique, foco, desabilitado e tooltip (que também é o nome acessível). Tamanhos `2xs`–`lg`, variantes `surface`/`ghost`, `shape="circle"`. **Liga/desliga:** `pressed` + `pressedTone` (`accent`/`positive`/`negative`) → `aria-pressed` e borda colorida (ex.: ✓ verde / ✕ vermelho). `tooltip` = balão mais longo que o `label`; `tooltipWide`. |
| `Input` | `Input/Input.stories.tsx` | Campo de texto de UMA linha (texto, número, preço, e-mail, senha). `invalid` = borda de erro + `aria-invalid`; tamanhos `sm`/`md`/`lg` (`lg` = login e formulários de tela cheia). |
| `ListButton` | `ListButton/ListButton.stories.tsx` | **Linha clicável de largura total:** opção de autocomplete (`role="option"`), item de histórico/notificação/menu, cabeçalho de seção recolhível (`aria-expanded`). `active`, `density` `none`/`sm`/`md`, `stacked`. O conteúdo e o tamanho da letra são do chamador. |
| `Modal` | `Modal/Modal.stories.tsx` | **Diálogo centralizado.** `role="dialog"` no painel (o fundo é `presentation`, `data-testid="modal-backdrop"`), título/subtítulo/`icon`/`headerActions`, `size` `sm`/`md`/`lg`, `dismissible={false}` trava fundo/Escape/X. Fecha pelo fundo (só clique NELE), Escape (ignora o já tratado) e X. Regras do `stopPropagation` no cabeçalho do arquivo. |
| `SearchInput` | `SearchInput/SearchInput.stories.tsx` | **Busca/filtro/autocomplete:** lupa + texto numa caixa, foco (borda azul) na caixa toda. `size` `sm`/`md`/`lg`; `className` = caixa, `inputClassName` = `<input>`, `trailing` = algo depois do texto (botão "limpar"); todo o resto (`ref`, `role`, `onKeyDown`, `aria-*`) vai pro `<input>`. |
| `Switch` | `Switch/Switch.stories.tsx` | **Interruptor** (`role="switch"`). Controlado: `checked` + `onCheckedChange(próximoValor)`; não muda sozinho (o chamador pode abrir uma confirmação antes de ligar). Nome por `aria-label` ou `<label>` em volta. |
| `Textarea` | `Textarea/Textarea.stories.tsx` | Campo de texto de VÁRIAS linhas (justificativas, observações, caixa de chat). Mesmo visual do `Input`; `resize` `vertical` (padrão) ou `none` (altura fixa pelo `rows`). |
| `Tooltip` | `Tooltip/Tooltip.stories.tsx` | Explicação ao passar o mouse **e ao focar** (teclado/toque). `wide`/`panel` para textos longos; portal `fixed`, não é cortado por `overflow`. |
| `Badge` | `Badge/Badge.stories.tsx` | Selo pequeno com tom (`positive`/`negative`/`warning`/`neutral`/`accent`), `size` `sm`/`md`, `icon`. |
| `Card` | `Card/Card.stories.tsx` | Cartão padrão (`rounded-[var(--radius-card)] border bg-surface-elevated shadow-card`), com cabeçalho opcional. |
| `ConfirmDialog` | `ConfirmDialog/ConfirmDialog.stories.tsx` | Confirmação sim/não em cima do `Modal` (`tone` danger p/ destrutivo, `loading`, texto dos botões). |
| `DeadlinePill` | `DeadlinePill/DeadlinePill.stories.tsx` | **Elemento-assinatura do produto:** pílula com arco de progresso e os dias restantes em mono (`12d`, `Hoje`, `Venceu`). Tom por urgência (`ok`/`soon`/`urgent`/`expired`/`unknown`) só com tokens semânticos; `aria-label` descreve o prazo. Regras vêm de `@repo/shared`. |
| `DeltaValue` | `DeltaValue/DeltaValue.stories.tsx` | Valor com sinal e cor (`+12,4%`, `−R$ 40`): positivo verde, negativo vermelho, sempre com o sinal escrito. |
| `Disclosure` | `Disclosure/Disclosure.stories.tsx` | Seção recolhível (`variant="section"` com ícone, título, descrição e contagem). Conteúdo só monta quando aberto. |
| `Dropdown` | `Dropdown/Dropdown.stories.tsx` | Menu de ações ancorado a um botão (Radix Popover). |
| `EmptyState` | `EmptyState/EmptyState.stories.tsx` | Estado vazio: ícone + uma frase + a próxima ação, centralizado no bloco. |
| `FilterPanel` | `FilterPanel/FilterPanel.stories.tsx` | Barra de filtros agrupada: linha de cima com busca/controles principais, painel com grupos rotulados, "Filtros ativos: N" + "Limpar"; abaixo de `lg` vira "Filtros (N)". |
| `Loading` | `Loading/Loading.stories.tsx` | Spinner pequeno — só dentro de botão ou "carregando mais…" (para blocos use `Skeleton`). |
| `PromptDialog` | `PromptDialog/PromptDialog.stories.tsx` | Diálogo que pede um texto (nome, motivo) em cima do `Modal`, com `Field`+`Input`/`Textarea`, validação e Enter/Esc. |
| `ScoreBar` | `ScoreBar/ScoreBar.stories.tsx` | Barra de nota 0–10 com o número formatado. |
| `ScoreRing` | `ScoreRing/ScoreRing.stories.tsx` | Anel de nota 0–10. |
| `Select` | `Select/Select.stories.tsx` | **O select do app** (nunca `<select>` nativo): lista num popover dentro da tela, teclado completo, Escape fecha só a lista. `size` `sm`/`md`/`lg`, `invalid`. |
| `SegmentedControl` | `SegmentedControl/SegmentedControl.stories.tsx` | Escolha única entre poucas opções lado a lado (`size` `sm`/`md`). |
| `Skeleton` | `Skeleton/Skeleton.stories.tsx` | Carregando no FORMATO do conteúdo: `Skeleton` (linha), `SkeletonRows`, `SkeletonCard`; sempre com `label`. |
| `Sparkline` | `Sparkline/Sparkline.stories.tsx` | Mini-curva ou barras (série curta) em SVG, tom por token. |
| `StatTile` | `StatTile/StatTile.stories.tsx` | Cartão de KPI (`variant="kpi"`): título, valor em mono, `hint`, `icon`/`iconTone`, `trailing` (mini-visual), `loading` com a mesma altura. |
| `Tabs` | `Tabs/Tabs.stories.tsx` | Abas: `pills` (visões), `side` (menu lateral de configurações), `underline` (raro). Aba ativa vai na URL. |
| `ThemeToggle` | `theme/ThemeToggle.stories.tsx` | Botão de tema claro/escuro (usa `useTheme`; troca a classe `dark` no `<html>`). Único componente sem painel claro/escuro. |
| `Toast` | `Toast/Toast.stories.tsx` | Aviso temporário (`tone`, fecha sozinho, `IconButton` de fechar). |

> Um componente novo entra aqui na MESMA mudança que o cria (o teste `src/storybook/component-conventions.test.ts` falha sem a linha).

## Ainda fora do `packages/ui`

_(nada — todo controle usa um componente daqui; liste só exceções legítimas com o porquê, e apague a linha quando migrar.)_

## Reuso no servidor

A mesma disciplina vale em `apps/web/src/server/` e em `packages/shared`: uma regra vive em UM lugar (função pura em `packages/shared`, nunca duplicada na rota nem num componente); antes de escrever um helper, procure um existente (`packages/shared` guarda tipos, formatadores, regras de prazo e o parser de recibo usados pelo navegador e pelo servidor). Cada regra nova nasce com o teste dela.
