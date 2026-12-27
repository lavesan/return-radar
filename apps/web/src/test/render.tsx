import { render, type RenderResult } from "@testing-library/react";
import type { ReactElement } from "react";
import { ThemeProvider, ToastProvider } from "@repo/ui";

/** Renders with the app's providers. Navigation hooks are mocked per test file with `mockNavigation`. */
export function renderApp(ui: ReactElement): RenderResult {
  return render(
    <ThemeProvider>
      <ToastProvider>{ui}</ToastProvider>
    </ThemeProvider>,
  );
}
