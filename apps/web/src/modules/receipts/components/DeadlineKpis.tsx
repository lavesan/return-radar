import { formatMoney } from "@repo/shared";
import { CalendarClock, CircleAlert, PackageOpen, Wallet } from "lucide-react";
import { StatTile } from "@repo/ui";
import type { DeadlineSummary } from "../lib/filters";

interface DeadlineKpisProps {
  summary: DeadlineSummary | null;
  loading?: boolean;
}

const PLACEHOLDER: DeadlineSummary = { total: 0, open: 0, within7: 0, expired: 0, openValueCents: 0, nextInDays: null, nextName: null };

/** The four KPI tiles at the top of the Prazos screen (a swipe strip on mobile). */
export function DeadlineKpis({ summary, loading = false }: DeadlineKpisProps) {
  const s = summary ?? PLACEHOLDER;
  return (
    <section
      aria-label="Resumo dos prazos"
      className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 py-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4"
    >
      <StatTile
        variant="kpi"
        className="w-44 shrink-0 snap-start sm:w-auto"
        loading={loading}
        loadingLabel="Carregando resumo"
        icon={<PackageOpen size={16} />}
        label="Prazo aberto"
        value={<span className="font-mono tabular-nums">{s.open}</span>}
        hint={`de ${s.total} ${s.total === 1 ? "item" : "itens"}`}
      />
      <StatTile
        variant="kpi"
        className="w-44 shrink-0 snap-start sm:w-auto"
        loading={loading}
        icon={<CalendarClock size={16} />}
        iconTone="warning"
        label="Vencem em 7 dias"
        value={<span className="font-mono tabular-nums">{s.within7}</span>}
        hint={s.nextName ? `o primeiro: ${s.nextName}` : "nada por perto"}
      />
      <StatTile
        variant="kpi"
        className="w-44 shrink-0 snap-start sm:w-auto"
        loading={loading}
        icon={<Wallet size={16} />}
        iconTone="positive"
        label="Ainda devolvível"
        value={<span className="font-mono tabular-nums">{formatMoney(s.openValueCents)}</span>}
        hint="soma dos itens abertos"
      />
      <StatTile
        variant="kpi"
        className="w-44 shrink-0 snap-start sm:w-auto"
        loading={loading}
        icon={<CircleAlert size={16} />}
        iconTone={s.expired > 0 ? "negative" : "accent"}
        label="Venceram"
        value={<span className="font-mono tabular-nums">{s.expired}</span>}
        hint={s.expired > 0 ? "já passou do prazo" : "nenhum por enquanto"}
      />
    </section>
  );
}
