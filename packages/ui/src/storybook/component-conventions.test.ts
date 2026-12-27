import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Trava mecânica das regras de `docs/ui-components.md`: quem criar um componente esquecendo a story em claro/escuro, o teste
 * ou a linha do catálogo quebra o CI em vez de depender de alguém lembrar.
 */
const SRC = path.resolve(import.meta.dirname, "..");
const CATALOG = readFileSync(path.resolve(SRC, "../../../docs/ui-components.md"), "utf8");
const INDEX = readFileSync(path.join(SRC, "index.ts"), "utf8");
/** Pastas que não são um componente próprio, ou que não cabem num painel claro/escuro. */
const NOT_A_COMPONENT = new Set(["lib", "test", "storybook", "styles"]);
const NO_LIGHT_DARK_PANEL = new Set(["theme"]); // `ThemeToggle` troca o tema do documento inteiro

const folders = readdirSync(SRC).filter((name) => statSync(path.join(SRC, name)).isDirectory() && !NOT_A_COMPONENT.has(name));

describe("convenções dos componentes de @repo/ui", () => {
  it("encontra os componentes", () => {
    expect(folders.length).toBeGreaterThan(10);
  });

  it.each(folders)("%s: story, teste, export e linha no catálogo", (folder) => {
    const files = readdirSync(path.join(SRC, folder));
    const stories = files.filter((f) => f.endsWith(".stories.tsx"));
    expect(stories, `${folder}: falta <Nome>.stories.tsx`).not.toHaveLength(0);
    for (const story of stories) {
      const source = readFileSync(path.join(SRC, folder, story), "utf8");
      expect(source, `${folder}/${story}: precisa de pelo menos uma story com \`play\``).toMatch(/\bplay\b/);
      if (!NO_LIGHT_DARK_PANEL.has(folder)) {
        expect(source, `${folder}/${story}: falta a story LightAndDark (claro e escuro lado a lado)`).toMatch(/export const LightAndDark\b/);
        expect(source, `${folder}/${story}: a LightAndDark deve usar ThemeComparison`).toContain("ThemeComparison");
        expect(source, `${folder}/${story}: a LightAndDark deve rodar expectLightAndDark no play`).toContain("expectLightAndDark");
      }
      expect(CATALOG, `docs/ui-components.md: falta a linha de ${folder}/${story}`).toContain(`${folder}/${story}`);
    }
    const tests = files.filter((f) => /\.test\.tsx?$/.test(f));
    expect(tests, `${folder}: falta o teste React Testing Library`).not.toHaveLength(0);
    expect(INDEX, `src/index.ts: falta exportar ${folder}`).toContain(`./${folder}/`);
    expect(existsSync(path.join(SRC, folder)), folder).toBe(true);
  });
});
