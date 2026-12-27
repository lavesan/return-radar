import { expect, test } from "@playwright/test";

// Every test gets a fresh browser context, so localStorage — the app's only storage — starts empty.

test("empty state, then add a receipt by pasting its text and see the deadline", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Nenhum recibo ainda")).toBeVisible();

  await page.getByRole("button", { name: "Adicionar recibo" }).first().click();
  await page.getByLabel("Texto do recibo").fill("Kabum\n20/12/2026\nTeclado MX Keys 699,00\nMouse MX Master 3 649,90\nTOTAL 1348,90");
  await expect(page.getByText("2 itens encontrados")).toBeVisible();
  await expect(page.getByLabel("Loja")).toHaveValue("Kabum");
  await page.getByRole("button", { name: "Salvar recibo" }).click();

  await expect(page.getByText("2 itens salvos de Kabum.")).toBeVisible();
  const list = page.getByRole("list", { name: "Itens por prazo" });
  await expect(list.getByText("Teclado MX Keys")).toBeVisible();
  await expect(list.getByText("Mouse MX Master 3")).toBeVisible();
  await expect(list.getByText("até 27/12")).toHaveCount(2);
});

test("the receipt survives a reload (it lives in the browser)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Adicionar recibo" }).first().click();
  await page.getByLabel("Texto do recibo").fill("Amazon\n10/12/2026\nFone Bose QC 1299,00");
  await page.getByRole("button", { name: "Salvar recibo" }).click();
  await expect(page.getByText("1 item salvo de Amazon.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("list", { name: "Itens por prazo" }).getByText("Fone Bose QC")).toBeVisible();
});

test("opens an item, shows where the deadline came from, and deletes the receipt", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Adicionar recibo" }).first().click();
  await page.getByLabel("Texto do recibo").fill("Amazon\n10/12/2026\nFone Bose QC 1299,00");
  await page.getByRole("button", { name: "Salvar recibo" }).click();
  await page.getByRole("button", { name: "Ver detalhes de Fone Bose QC" }).click();
  await expect(page.getByText("Origem do prazo")).toBeVisible();
  await expect(page.getByText("estimado")).toBeVisible();
  await page.getByRole("button", { name: /Excluir recibo/ }).click();
  await expect(page.getByText("Nenhum recibo ainda")).toBeVisible();
});

test("the filter lives in the URL", async ({ page }) => {
  await page.goto("/?prazo=vencidos");
  await expect(page.getByRole("tab", { name: "Vencidos", selected: true })).toBeVisible();
  await page.getByRole("tab", { name: "Todos" }).click();
  await expect(page).not.toHaveURL(/prazo=/);
});

test("the policy route validates its input and never exposes a key", async ({ request }) => {
  const bad = await request.post("/api/policy", { data: { store: "", purchasedAt: "x" } });
  expect(bad.status()).toBe(400);
  const ok = await request.post("/api/policy", { data: { store: "Mercado Livre", purchasedAt: "2026-12-20" } });
  expect(ok.status()).toBe(200);
  const body = await ok.text();
  expect(body).toContain('"source":"store"');
  expect(body).not.toMatch(/pm_live_|Bearer/);
});
