"use client";

import type { ReactNode } from "react";
import { ThemeProvider, ToastProvider } from "@repo/ui";
import { SeedOnFirstVisit } from "@/modules/receipts";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <SeedOnFirstVisit />
        {children}
      </ToastProvider>
    </ThemeProvider>
  );
}
