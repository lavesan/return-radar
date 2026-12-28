import { formatDate, formatMoney } from "@repo/shared";
import { Eye } from "lucide-react";
import { DeadlinePill, IconButton } from "@repo/ui";
import type { ReceiptItem } from "../lib/types";

interface ItemRowProps {
  item: ReceiptItem;
  onOpen: (item: ReceiptItem) => void;
}

/** One item: name + store/date on the left, price, deadline date and the signature `DeadlinePill` on the right. */
export function ItemRow({ item, onOpen }: ItemRowProps) {
  return (
    <li className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0 sm:gap-4 sm:px-5">
      <div
        aria-hidden="true"
        className="hidden size-9 shrink-0 items-center justify-center rounded-[10px] bg-surface text-sm font-semibold text-muted-foreground sm:flex"
      >
        {item.store.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {item.store} · purchased {formatDate(item.purchasedAt, true)}
          <span className="font-mono tabular-nums sm:hidden"> · {formatMoney(item.priceCents, item.currency)}</span>
        </p>
      </div>
      <span className="hidden w-28 shrink-0 text-right font-mono text-[13px] tabular-nums text-foreground sm:block">
        {formatMoney(item.priceCents, item.currency)}
      </span>
      <span className="hidden w-24 shrink-0 text-right text-xs text-subtle-foreground md:block">
        {item.deadline ? `until ${formatDate(item.deadline, true)}` : "no deadline"}
      </span>
      <DeadlinePill daysLeft={item.daysLeft} windowDays={item.windowDays} />
      <IconButton label={`View details for ${item.name}`} icon={<Eye size={16} />} onClick={() => onOpen(item)} />
    </li>
  );
}
