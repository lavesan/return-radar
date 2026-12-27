"use client";

import { ListChecks, Plus, Radar, Receipt } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Button, ThemeToggle, cn } from "@repo/ui";

const NAV = [
  { href: "/", label: "Prazos", icon: ListChecks },
  { href: "/recibos", label: "Recibos", icon: Receipt },
];

interface AppShellProps {
  onAdd: () => void;
  children: ReactNode;
}

function useActive() {
  const pathname = usePathname();
  return (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
}

/** Sidebar on desktop, bottom nav on mobile. */
export function AppShell({ onAdd, children }: AppShellProps) {
  const isActive = useActive();
  const mobileLink = (item: (typeof NAV)[number]) => {
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={isActive(item.href) ? "page" : undefined}
        className={cn("flex min-w-16 flex-col items-center gap-0.5 px-3 py-1 text-[11px]", isActive(item.href) ? "text-accent" : "text-muted-foreground")}
      >
        <Icon size={18} aria-hidden />
        {item.label}
      </Link>
    );
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[232px_1fr]">
      <aside className="hidden flex-col gap-6 border-r border-border bg-surface px-4 py-5 lg:flex">
        <div className="flex items-center gap-2 px-2 text-foreground">
          <Radar size={20} className="text-accent" aria-hidden />
          <span className="text-[15px] font-semibold tracking-tight">Return Radar</span>
        </div>
        <Button icon={<Plus size={14} aria-hidden />} onClick={onAdd}>
          Adicionar recibo
        </Button>
        <nav aria-label="Principal" className="flex flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                isActive(href) ? "bg-accent-muted text-foreground" : "text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
              )}
            >
              <Icon size={16} aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex items-center justify-between px-2 text-xs text-subtle-foreground">
          <span>Dados só neste navegador</span>
          <ThemeToggle />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col pb-20 lg:pb-0">
        <header className="flex items-center justify-between border-b border-border px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <Radar size={18} className="text-accent" aria-hidden />
            <span className="text-sm font-semibold">Return Radar</span>
          </div>
          <ThemeToggle />
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 lg:py-8">{children}</main>
      </div>

      <nav aria-label="Principal (celular)" className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-border bg-surface-elevated px-2 py-1.5 lg:hidden">
        {mobileLink(NAV[0]!)}
        <button type="button" onClick={onAdd} aria-label="Adicionar recibo" className="-mt-5 flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-[var(--shadow-accent)]">
          <Plus size={22} aria-hidden />
        </button>
        {mobileLink(NAV[1]!)}
      </nav>
    </div>
  );
}
