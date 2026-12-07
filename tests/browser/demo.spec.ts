import { test, expect } from "@playwright/test";

test("merchant can add a customer, stamp a card, correct it and retain data after reload", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page
    .getByRole("button", { name: "Aggiungi cliente", exact: true })
    .click();
  await page.getByLabel("Nome e cognome").fill("Andrea Demo");
  await page.getByLabel("Email facoltativa").fill("andrea@example.com");
  await page.getByRole("button", { name: "Crea carta", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Mostra la carta di Andrea Demo" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Aggiungi un timbro a Andrea Demo" })
    .click();
  await expect(page.getByLabel("1 timbri su 9")).toBeVisible();
  await page
    .getByRole("button", { name: "Rimuovi un timbro a Andrea Demo" })
    .click();
  await page.getByLabel("Motivo della correzione").fill("Timbro duplicato");
  await page
    .getByRole("button", { name: "Rimuovi un timbro", exact: true })
    .click();
  await expect(page.getByLabel("0 timbri su 9")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Mostra la carta di Andrea Demo" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Attività", exact: true }).click();
  await expect(page.getByText("Motivo: Timbro duplicato")).toBeVisible();
  expect(errors).toEqual([]);
});

test("reward redemption starts a fresh card and cannot be repeated", async ({
  page,
}) => {
  await page.goto("/");
  const row = page.getByRole("row").filter({ hasText: "Elena Costa" });
  await row.getByRole("button", { name: "Riscatta", exact: true }).click();
  await page.getByRole("button", { name: "Conferma riscatto" }).click();
  await expect(
    row.getByRole("button", { name: "Riscatta", exact: true }),
  ).toHaveCount(0);
  await expect(
    row.getByRole("button", { name: "Aggiungi un timbro a Elena Costa" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Mostra la carta di Elena Costa" })
    .click();
  await expect(page.getByLabel("0 timbri su 9")).toBeVisible();
});

test("brand preview updates live, saves, and reward changes preserve started cards", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "La tua carta", exact: true }).click();
  await page
    .getByLabel("Nome dell’attività", { exact: true })
    .fill("Studio Demo");
  await page.getByLabel(/^Monogramma/).fill("SD");
  await page.getByRole("button", { name: "Albicocca", exact: true }).click();
  await expect(page.locator(".loyalty-card")).toContainText("Studio Demo");
  await page.getByRole("button", { name: "Salva aspetto" }).click();
  await page.reload();
  await expect(page.locator(".loyalty-card")).toContainText("Studio Demo");
  await page
    .getByRole("button", { name: "Premio e raccolta", exact: true })
    .click();
  await page.getByLabel(/^Nome del premio/).fill("Un vantaggio speciale");
  await page.getByRole("button", { name: "5", exact: true }).click();
  await page.getByRole("button", { name: "Salva premio" }).click();
  await page.getByRole("button", { name: "Panoramica", exact: true }).click();
  await expect(page.getByLabel("7 timbri su 9")).toBeVisible();
  await page.getByRole("button", { name: "Vista cliente" }).click();
  await expect(page.locator(".standalone")).toContainText("Un regalo speciale");
  await expect(
    page.getByAltText("Codice QR dimostrativo della carta cliente"),
  ).toBeVisible();
});

test("customers search, ready filter and reset work", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Clienti/ }).click();
  await page.getByRole("searchbox").fill("sofia");
  await expect(
    page.getByRole("button", { name: "Mostra la carta di Sofia Bianchi" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Mostra la carta di Elena Costa" }),
  ).toHaveCount(0);
  await page.getByRole("searchbox").fill("");
  await page.getByLabel("Filtra clienti per stato").selectOption("ready");
  await expect(
    page.getByRole("button", { name: "Mostra la carta di Elena Costa" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Mostra la carta di Sofia Bianchi" }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Ripristina demo", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Ripristina demo", exact: true })
    .click();
  await page.getByLabel("Filtra clienti per stato").selectOption("all");
  await expect(
    page.getByRole("button", { name: "Mostra la carta di Sofia Bianchi" }),
  ).toBeVisible();
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`layout remains usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/dashboard-${width}.png`,
      fullPage: true,
    });
    await page.getByRole("button", { name: "Vista cliente" }).click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await expect(page.getByLabel("7 timbri su 9")).toBeVisible();
    if (width === 390)
      await page.screenshot({
        path: "test-results/customer-390.png",
        fullPage: true,
      });
    await page.getByRole("button", { name: "Torna al pannello" }).click();
    if (width < 651) {
      await page.getByRole("button", { name: "Apri menu" }).click();
      await page
        .getByRole("button", { name: "La tua carta", exact: true })
        .click();
      await expect(
        page.getByLabel("Nome dell’attività", { exact: true }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
  });
}
