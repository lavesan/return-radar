import { render, screen, act } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { ThemeProvider, useTheme } from "./useTheme";

function Probe() {
  const { theme, setTheme } = useTheme();
  return (
    <>
      <span data-testid="t">{theme}</span>
      <button onClick={() => setTheme("light")}>go-light</button>
    </>
  );
}

describe("readInitialTheme / ThemeProvider", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark", "light");
  });

  it("respects an explicit initialTheme prop", () => {
    render(
      <ThemeProvider initialTheme="light">
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("t").textContent).toBe("light");
  });

  it("reads a pre-existing `light` class on <html>", () => {
    document.documentElement.classList.add("light");
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("t").textContent).toBe("light");
  });

  it("reads a pre-existing `dark` class on <html>", () => {
    document.documentElement.classList.add("dark");
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("t").textContent).toBe("dark");
  });

  it("falls back to dark with nothing set", () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("t").textContent).toBe("dark");
  });

  it("setTheme updates the html class", () => {
    render(
      <ThemeProvider initialTheme="dark">
        <Probe />
      </ThemeProvider>,
    );
    act(() => {
      screen.getByText("go-light").click();
    });
    expect(screen.getByTestId("t").textContent).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
