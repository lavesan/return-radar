"use client";

import { Inbox } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Button, Card, EmptyState, SegmentedControl, SkeletonRows, useToast } from "@repo/ui";
import { useItems } from "../hooks/useReceipts";
import { SEED_ID_PREFIX } from "../lib/seed";
import { useLoadExamples } from "../hooks/useLoadExamples";
import { useRemoveReceipt } from "../hooks/useRemoveReceipt";
import { filterItems, parseFilter, summarize, type DeadlineFilter } from "../lib/filters";
import type { ReceiptItem } from "../lib/types";
import { DeadlineKpis } from "./DeadlineKpis";
import { ItemPanel } from "./ItemPanel";
import { ItemRow } from "./ItemRow";

const OPTIONS: { value: DeadlineFilter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "7dias", label: "Vencem em 7 dias" },
  { value: "vencidos", label: "Vencidos" },
];

/** Home: KPI strip, filter (kept in the URL) and every item sorted by its return deadline. */
export function DeadlinesScreen() {
  const items = useItems();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [selected, setSelected] = useState<ReceiptItem | null>(null);
  const remove = useRemoveReceipt();
  const examples = useLoadExamples();
  const { showToast } = useToast();

  const filter = parseFilter(params.get("prazo"));
  const loading = items === null;
  const list = useMemo(() => items ?? [], [items]);
  const summary = useMemo(() => (items ? summarize(items) : null), [items]);
  const visible = useMemo(() => filterItems(list, filter), [list, filter]);

  const setFilter = (value: DeadlineFilter) => router.replace(value === "todos" ? pathname : `${pathname}?prazo=${value}`);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Prazos de devolução</h1>
        <p className="mt-1 text-sm text-muted-foreground">O último dia para devolver cada item, do mais urgente ao mais tranquilo.</p>
        {items?.some((i) => i.receiptId.startsWith(SEED_ID_PREFIX)) ? (
          <p className="mt-2 text-xs text-subtle-foreground">
            Começa com as 5 compras mais recentes do autor no Mercado Livre. Exclua-as e adicione as suas — tudo fica só no seu navegador.
          </p>
        ) : null}
      </div>

      <DeadlineKpis summary={summary} loading={loading} />

      <Card flush title="Itens" actions={<SegmentedControl ariaLabel="Filtrar prazos" value={filter} onChange={setFilter} options={OPTIONS} />}>
        {loading ? (
          <SkeletonRows rows={5} label="Carregando itens" />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<Inbox size={22} />}
            title={list.length === 0 ? "Nenhum recibo ainda" : "Nada neste filtro"}
            description={
              list.length === 0
                ? "Cole o texto de uma compra em “Adicionar recibo” — ou carregue exemplos para ver o app funcionando. Tudo fica só neste navegador."
                : "Troque o filtro para ver os outros itens."
            }
            action={
              list.length === 0 ? (
                <div className="flex flex-col items-center gap-2">
                  <Button variant="secondary" loading={examples.pending} onClick={() => void examples.load()}>
                    Carregar exemplos
                  </Button>
                  {examples.error ? (
                    <p role="alert" className="text-xs text-negative">
                      {examples.error}
                    </p>
                  ) : null}
                </div>
              ) : (
                <Button variant="secondary" onClick={() => setFilter("todos")}>
                  Ver todos
                </Button>
              )
            }
          />
        ) : (
          <ul aria-label="Itens por prazo">
            {visible.map((item) => (
              <ItemRow key={item.id} item={item} onOpen={setSelected} />
            ))}
          </ul>
        )}
      </Card>

      <ItemPanel
        item={selected}
        onClose={() => setSelected(null)}
        onDeleteReceipt={(id) => {
          remove(id);
          setSelected(null);
          showToast({ tone: "neutral", message: "Recibo excluído." });
        }}
      />
    </div>
  );
}
