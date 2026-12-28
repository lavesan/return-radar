import { formatDate, formatMoney } from "@repo/shared";
import { Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Badge, Button, DeadlinePill, Modal } from "@repo/ui";
import type { ReceiptItem } from "../lib/types";

interface ItemPanelProps {
  item: ReceiptItem | null;
  onClose: () => void;
  onDeleteReceipt: (receiptId: string) => void;
}

const SOURCE_LABEL: Record<string, string> = {
  mock: "Demo",
  pricemend: "Pricemend",
  statutory: "Lei (CDC)",
  store: "Store policy",
};

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border py-2.5 text-sm last:border-b-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right text-foreground">{children}</dd>
    </div>
  );
}

/** Side panel with everything known about one item and where its deadline came from. */
export function ItemPanel({ item, onClose, onDeleteReceipt }: ItemPanelProps) {
  return (
    <Modal
      open={item !== null}
      onClose={onClose}
      placement="right"
      size="md"
      title={item?.name ?? ""}
      subtitle={item ? `${item.store} · ${formatDate(item.purchasedAt)}` : undefined}
      footer={
        item ? (
          <div className="flex w-full justify-between gap-2">
            <Button variant="dangerOutline" icon={<Trash2 size={14} aria-hidden />} onClick={() => onDeleteReceipt(item.receiptId)}>
              Delete receipt
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        ) : undefined
      }
    >
      {item ? (
        <div className="flex flex-col gap-4">
          <DeadlinePill daysLeft={item.daysLeft} windowDays={item.windowDays} className="self-start" />
          <dl>
            <Row label="Amount">
              <span className="font-mono tabular-nums">{formatMoney(item.priceCents, item.currency)}</span>
            </Row>
            <Row label="Purchased on">{formatDate(item.purchasedAt)}</Row>
            <Row label="Return window">{item.windowDays === null ? "not stated" : `${item.windowDays} days`}</Row>
            <Row label="Last day">{item.deadline ? formatDate(item.deadline) : "—"}</Row>
            <Row label="Deadline source">
              <span className="inline-flex items-center gap-2">
                {SOURCE_LABEL[item.policySource] ?? item.policySource}
                <Badge tone={item.policyConfidence === "confirmed" ? "positive" : "warning"} size="sm">
                  {item.policyConfidence === "confirmed" ? "confirmed" : "estimated"}
                </Badge>
              </span>
            </Row>
          </dl>
          {item.policyNote ? <p className="text-xs text-muted-foreground">{item.policyNote}</p> : null}
        </div>
      ) : null}
    </Modal>
  );
}
