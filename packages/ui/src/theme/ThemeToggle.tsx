import { Moon, Sun } from "lucide-react";
import { IconButton } from "../IconButton/IconButton";
import { useTheme } from "./useTheme";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  return (
    <IconButton
      onClick={toggle}
      label={isDark ? "Tema claro" : "Tema escuro"}
      icon={isDark ? <Moon size={16} aria-hidden /> : <Sun size={16} aria-hidden />}
    />
  );
}
