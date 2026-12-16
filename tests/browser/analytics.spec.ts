import { test, expect } from "@playwright/test";
import { createDemo, registerPurchase, STORAGE_KEY } from "../../src/model.mjs";

test("charts isolate customer purchases, explain missing amounts and update after a sale", async ({
  page,
}) => {
  let state = createDemo();
  state.purchases = [];
  const sale = (name: string, quantity: number, price: number | null) => ({
    stamps: 0,
    items: [{ name, quantity, unitPriceCents: price }],
  });
  state = registerPurchase(state, "sofia", sale("Articolo Test", 1, 1000));
  state = registerPurchase(state, "sofia", sale("Articolo Test", 2, null));
  state = registerPurchase(state, "luca", sale("Altro cliente", 1, 20000));
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: STORAGE_KEY, value: JSON.stringify(state) },
  );
  await page.goto("/?piano=completo");
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  const charts = page.getByRole("region", {
    name: "Statistiche acquisti cliente",
  });
  await expect(page.locator(".customer-profile-summary")).toHaveCount(0);
  await expect(charts.locator(".analytics-heading")).toContainText(
    "2 acquisti",
  );
  await expect(charts.locator(".analytics-heading")).toContainText("10,00");
  await expect(charts).not.toContainText("Altro cliente");
  await expect(charts.locator(".analytics-footnote")).toContainText(
    "1 acquisto senza importo",
  );
  await expect(charts.locator(".analytics-products")).toContainText("3 pz");
  await page.getByRole("button", { name: "Acquisti", exact: true }).click();
  await expect(charts.locator(".analytics-current strong")).toHaveText(
    "2 acquisti",
  );
  await page
    .getByLabel("Periodo statistiche", { exact: true })
    .selectOption("12");
  await expect(charts.locator(".analytics-bars > button")).toHaveCount(12);
  await charts.locator(".analytics-bars > button").first().focus();
  await expect(charts.locator(".analytics-current strong")).toHaveText(
    "0 acquisti",
  );
  await page
    .getByRole("button", { name: "Nuovo acquisto", exact: true })
    .click();
  await page
    .getByLabel("Prodotto o servizio 1", { exact: true })
    .fill("Nuovo articolo");
  await page.getByLabel("Prezzo unitario 1", { exact: true }).fill("5");
  await page
    .getByRole("button", { name: "Salva acquisto e timbri", exact: true })
    .click();
  await expect(charts.locator(".analytics-heading")).toContainText(
    "3 acquisti",
  );
  await expect(charts.locator(".analytics-heading")).toContainText("15,00");
  await expect(charts.locator(".analytics-products")).toContainText(
    "Nuovo articolo",
  );
});

test("charts show empty state without inventing spending", async ({ page }) => {
  const state = createDemo();
  state.purchases = [];
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: STORAGE_KEY, value: JSON.stringify(state) },
  );
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/?piano=completo");
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  await expect(page.locator(".analytics-footnote")).toHaveText(
    "Nessun acquisto nel periodo selezionato.",
  );
  await expect(page.locator(".analytics-products")).toContainText(
    "I prodotti compariranno",
  );
  await page
    .getByLabel("Periodo statistiche", { exact: true })
    .selectOption("12");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
