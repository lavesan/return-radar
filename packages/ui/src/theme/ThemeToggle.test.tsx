import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach } from "vitest";
import { ThemeToggle } from "./ThemeToggle";
import { ThemeProvider, useTheme } from "./useTheme";

function ThemeProbe() {
  const { theme } = useTheme();
  return <span data-testid="theme">{theme}</span>;
}

describe("ThemeToggle / useTheme", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark");
  });

  it("toggles the theme and the <html> dark class on click", async () => {
    render(
      <ThemeProvider initialTheme="light">
        <ThemeToggle />
        <ThemeProbe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("theme").textContent).toBe("light");

    await userEvent.click(screen.getByRole("button", { name: /tema escuro/i }));
    expect(screen.getByTestId("theme").textContent).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    await userEvent.click(screen.getByRole("button", { name: /tema claro/i }));
    expect(screen.getByTestId("theme").textContent).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("useTheme throws outside a provider", () => {
    const spy = () => render(<ThemeProbe />);
    expect(spy).toThrow(/ThemeProvider/);
  });
});
