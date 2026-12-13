import { test, expect } from "@playwright/test";

test("merchant records products and stamps together and history persists", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  await expect(
    page.getByRole("heading", { name: "Registra acquisto", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByLabel("Prodotto o servizio 1", { exact: true })
    .fill("Prodotto A");
  await page.getByLabel("Codice articolo 1", { exact: true }).fill("A-01");
  await page.getByLabel("Quantità 1", { exact: true }).fill("2");
  await page.getByLabel("Prezzo unitario 1", { exact: true }).fill("12.90");
  await page
    .getByRole("button", { name: "Aggiungi riga", exact: true })
    .click();
  await page
    .getByLabel("Prodotto o servizio 2", { exact: true })
    .fill("Servizio B");
  await page.getByLabel("Prezzo unitario 2", { exact: true }).fill("5");
  await page
    .getByLabel("Nota acquisto", { exact: true })
    .fill("Ritiro in negozio");
  await page
    .getByRole("button", { name: "Salva acquisto e timbri", exact: true })
    .click();
  await expect(page.locator(".customer-loyalty-summary")).toContainText("8");
  await expect(page.locator(".purchase-history-item")).toHaveCount(4);
  await page.locator(".purchase-history-item summary").first().click();
  await expect(page.locator(".purchase-history-body").first()).toContainText(
    "A-01",
  );
  await expect(page.locator(".purchase-history-body").first()).toContainText(
    "Ritiro in negozio",
  );
  await expect(
    page.locator(".purchase-history-item summary").first(),
  ).toContainText("30,80");
  await expect(page.locator(".customer-frequent")).toContainText("Prodotto A");
  await page.screenshot({
    path: "test-results/customer-management-desktop.png",
    fullPage: true,
  });
  await page.reload();
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  await expect(page.locator(".purchase-history-item")).toHaveCount(4);
  await expect(page.locator(".customer-loyalty-summary")).toContainText("8");
  await page.getByRole("button", { name: "Apri carta", exact: true }).click();
  await expect(page.locator("body")).not.toContainText("Ritiro in negozio");
});

for (const width of [320, 390, 1024])
  test(`customer management works at ${width}px including a full card`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.getByRole("button", { name: "Dettagli di Elena Costa" }).click();
    await expect(
      page.getByLabel("Timbri da assegnare", { exact: true }),
    ).toHaveValue("0");
    await page
      .getByLabel("Prodotto o servizio 1", { exact: true })
      .fill("Prodotto C");
    await page
      .getByRole("button", { name: "Salva acquisto e timbri", exact: true })
      .click();
    await expect(page.locator(".purchase-history-item")).toHaveCount(4);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/customer-management-${width}.png`,
      fullPage: true,
    });
    await page
      .getByRole("button", { name: "Riscatta premio", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Conferma riscatto", exact: true })
      .click();
    await expect(page.locator(".customer-loyalty-summary")).toContainText("0");
    await expect(page.locator(".purchase-history-item")).toHaveCount(4);
  });
