import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface EmptyStateProps {
  /** A lucide icon (rendered `text-subtle-foreground`). */
  icon?: ReactNode;
  title: string;
  description?: string;
  /** The next action — usually a `Button`. */
  action?: ReactNode;
  className?: string;
}

/** Icon + one sentence + the next action, centered in its block (design-system §3). */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-12 text-center", className)}>
      {icon ? <div className="text-subtle-foreground" aria-hidden="true">{icon}</div> : null}
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
