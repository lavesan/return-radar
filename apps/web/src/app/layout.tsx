import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import { AppFrame } from "@/shared/components/AppShell/AppFrame";
import { Providers } from "@/shared/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Return Radar",
  description: "Cole um recibo e veja o último dia para devolver cada item.",
};

export const viewport: Viewport = { themeColor: "#080e0e" };

/** Runs before first paint so the saved (or system) theme is applied without a flash. */
const THEME_INIT = `(function(){try{var s=localStorage.getItem("theme");var t=s||(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.classList.toggle("dark",t==="dark")}catch(e){document.documentElement.classList.add("dark")}})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <Script id="theme-init" strategy="beforeInteractive">
          {THEME_INIT}
        </Script>
        <Providers>
          <AppFrame>{children}</AppFrame>
        </Providers>
      </body>
    </html>
  );
}
