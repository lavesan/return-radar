import { formatMoney } from "@repo/shared";
import { CalendarClock, CircleAlert, PackageOpen, Wallet } from "lucide-react";
import { StatTile } from "@repo/ui";
import type { DeadlineSummary } from "../lib/filters";

interface DeadlineKpisProps {
  summary: DeadlineSummary | null;
  loading?: boolean;
}

const PLACEHOLDER: DeadlineSummary = { total: 0, open: 0, within7: 0, expired: 0, openValues: [], nextInDays: null, nextName: null };

/** The four KPI tiles at the top of the Prazos screen (a swipe strip on mobile). */
export function DeadlineKpis({ summary, loading = false }: DeadlineKpisProps) {
  const s = summary ?? PLACEHOLDER;
  return (
    <section
      aria-label="Deadline summary"
      className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 py-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4"
    >
      <StatTile
        variant="kpi"
        className="w-44 shrink-0 snap-start sm:w-auto"
        loading={loading}
        loadingLabel="Loading summary"
        icon={<PackageOpen size={16} />}
        label="Open deadlines"
        value={<span className="font-mono tabular-nums">{s.open}</span>}
        hint={`of ${s.total} ${s.total === 1 ? "item" : "items"}`}
      />
      <StatTile
        variant="kpi"
        className="w-44 shrink-0 snap-start sm:w-auto"
        loading={loading}
        icon={<CalendarClock size={16} />}
        iconTone="warning"
        label="Due in 7 days"
        value={<span className="font-mono tabular-nums">{s.within7}</span>}
        hint={s.nextName ? `first: ${s.nextName}` : "nothing close"}
      />
      <StatTile
        variant="kpi"
        className="w-44 shrink-0 snap-start sm:w-auto"
        loading={loading}
        icon={<Wallet size={16} />}
        iconTone="positive"
        label="Still returnable"
        value={<span className="font-mono tabular-nums">{s.openValues.length === 0 ? formatMoney(0) : s.openValues.slice(0, 2).map((v) => formatMoney(v.cents, v.currency)).join(" + ")}</span>}
        hint={s.openValues.length > 2 ? `+${s.openValues.length - 2} more currencies` : "sum of open items"}
      />
      <StatTile
        variant="kpi"
        className="w-44 shrink-0 snap-start sm:w-auto"
        loading={loading}
        icon={<CircleAlert size={16} />}
        iconTone={s.expired > 0 ? "negative" : "accent"}
        label="Expired"
        value={<span className="font-mono tabular-nums">{s.expired}</span>}
        hint={s.expired > 0 ? "past the deadline" : "none so far"}
      />
    </section>
  );
}
