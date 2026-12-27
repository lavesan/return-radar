import { expect, test } from "@playwright/test";

// Every test gets a fresh browser context, so localStorage — the app's only storage — starts empty.

test("empty state, then add a receipt by pasting its text and see the deadline", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("No receipts yet")).toBeVisible();

  await page.getByRole("button", { name: "Add receipt" }).first().click();
  await page.getByLabel("Receipt text").fill("Kabum\n2026-12-20\nMX Keys keyboard 699.00\nMX Master 3 mouse 649.90\nTOTAL 1348.90");
  await expect(page.getByText("2 items found")).toBeVisible();
  await expect(page.getByLabel("Store")).toHaveValue("Kabum");
  await page.getByRole("button", { name: "Save receipt" }).click();

  await expect(page.getByText("2 items saved from Kabum.")).toBeVisible();
  const list = page.getByRole("list", { name: "Items by deadline" });
  await expect(list.getByText("MX Keys keyboard")).toBeVisible();
  await expect(list.getByText("MX Master 3 mouse")).toBeVisible();
  await expect(list.getByText("until Dec 27")).toHaveCount(2);
});

test("the receipt survives a reload (it lives in the browser)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add receipt" }).first().click();
  await page.getByLabel("Receipt text").fill("Amazon\n2026-12-10\nBose QC headphones 1299.00");
  await page.getByRole("button", { name: "Save receipt" }).click();
  await expect(page.getByText("1 item saved from Amazon.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("list", { name: "Items by deadline" }).getByText("Bose QC headphones")).toBeVisible();
});

test("opens an item, shows where the deadline came from, and deletes the receipt", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add receipt" }).first().click();
  await page.getByLabel("Receipt text").fill("Amazon\n2026-12-10\nBose QC headphones 1299.00");
  await page.getByRole("button", { name: "Save receipt" }).click();
  await page.getByRole("button", { name: "View details for Bose QC headphones" }).click();
  await expect(page.getByText("Deadline source")).toBeVisible();
  await expect(page.getByText("estimated")).toBeVisible();
  await page.getByRole("button", { name: /Delete receipt/ }).click();
  await expect(page.getByText("No receipts yet")).toBeVisible();
});

test("the filter lives in the URL", async ({ page }) => {
  await page.goto("/?filter=expired");
  await expect(page.getByRole("tab", { name: "Expired", selected: true })).toBeVisible();
  await page.getByRole("tab", { name: "All" }).click();
  await expect(page).not.toHaveURL(/filter=/);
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
