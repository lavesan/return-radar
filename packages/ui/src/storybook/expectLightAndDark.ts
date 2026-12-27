import { expect, within } from "storybook/test";

/**
 * `play` de toda story `LightAndDark`: confirma que os DOIS painéis existem e que cada um realmente pegou os tokens do
 * seu tema (fundos diferentes e o claro mais claro que o escuro). Sem isso, um painel "claro" que herdou o escuro da
 * página passaria despercebido — a story ficaria bonita e mentirosa.
 */
export async function expectLightAndDark(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  const light = canvas.getByTestId("theme-panel-light");
  const dark = canvas.getByTestId("theme-panel-dark");
  const bg = (el: HTMLElement) => getComputedStyle(el).backgroundColor;
  const luminance = (css: string) => {
    const [r, g, b] = (css.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
  };
  await expect(bg(light)).not.toBe(bg(dark));
  await expect(luminance(bg(light))).toBeGreaterThan(luminance(bg(dark)));
}
