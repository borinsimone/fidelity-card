import { test, expect } from "@playwright/test";

test("merchant can add a customer, stamp a card, correct it and retain data after reload", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?piano=completo");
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
  await page.goto("/?piano=completo");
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

test("reward changes preserve started cards and the card editor is removed", async ({
  page,
}) => {
  await page.goto("/?piano=completo");
  await expect(
    page.getByRole("button", { name: "La tua carta", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /Personalizza|Disegna la tua carta/ }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Premio e raccolta", exact: true })
    .click();
  await page.getByLabel(/^Nome del premio/).fill("Un vantaggio speciale");
  await page.getByRole("button", { name: "5", exact: true }).click();
  await page.getByRole("button", { name: "Salva premio" }).click();
  await page.getByRole("button", { name: "Panoramica", exact: true }).click();
  await expect(page.getByLabel("7 timbri su 9")).toBeVisible();
  await page
    .getByRole("button", { name: "Apri la carta cliente a schermo intero" })
    .click();
  await expect(page.locator(".standalone")).toContainText(
    "Borraccia termica in omaggio",
  );
  await expect(
    page.getByAltText("Codice QR dimostrativo della carta cliente"),
  ).toBeVisible();
});

test("customers search, ready filter and reset work", async ({ page }) => {
  await page.goto("/?piano=completo");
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

test("QR opens the email demo flow, preserves the session and follows merchant updates", async ({
  page,
  context,
}) => {
  await page.goto("/?piano=completo");
  await page.getByRole("button", { name: "QR clienti", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "La tua carta", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByAltText("QR del negozio per l’accesso clienti"),
  ).toBeVisible();
  const url = await page.getByLabel("Link per i clienti").inputValue();
  expect(new URL(url).searchParams.get("view")).toBe("access");
  const client = await context.newPage();
  await client.goto(url);
  await client.evaluate(() => {
    const event = new Event("beforeinstallprompt");
    Object.assign(event, {
      prompt: async () => {
        document.documentElement.dataset.installRequested = "true";
      },
      userChoice: Promise.resolve({ outcome: "dismissed" }),
    });
    window.dispatchEvent(event);
  });
  await client
    .getByLabel("La tua email", { exact: true })
    .fill(" SOFIA@EXAMPLE.COM ".trim());
  await client
    .getByRole("button", { name: "Ricevi il link di accesso" })
    .click();
  await expect(
    client.getByText("In questa demo non inviamo email.", { exact: false }),
  ).toBeVisible();
  await client.getByRole("button", { name: "Apri link dimostrativo" }).click();
  await expect(client.getByLabel("7 timbri su 9")).toBeVisible();
  await page.getByRole("button", { name: "Panoramica", exact: true }).click();
  await page
    .getByRole("button", { name: "Aggiungi un timbro a Sofia Bianchi" })
    .click();
  await expect(client.getByLabel("8 timbri su 9")).toBeVisible();
  await client
    .getByRole("button", { name: "Aggiungi alla schermata Home" })
    .click();
  await expect(client.locator("html")).toHaveAttribute(
    "data-install-requested",
    "true",
  );
  await client.reload();
  await expect(client.getByLabel("8 timbri su 9")).toBeVisible();
  await client
    .getByRole("button", { name: "Aggiungi alla schermata Home" })
    .click();
  await expect(client.getByRole("dialog")).toBeVisible();
  await client.getByRole("button", { name: "Ho capito", exact: true }).click();
  await client.getByRole("button", { name: "Esci dalla carta" }).click();
  await expect(
    client.getByLabel("La tua email", { exact: true }),
  ).toBeVisible();
});

test("an unknown email does not open a different customer's card", async ({
  page,
}) => {
  await page.goto("/?view=access");
  await page
    .getByLabel("La tua email", { exact: true })
    .fill("unknown@example.com");
  await page.getByRole("button", { name: "Ricevi il link di accesso" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Nessuna carta demo associata",
  );
  await expect(
    page.getByRole("button", { name: "Apri link dimostrativo" }),
  ).toHaveCount(0);
  await expect(page.locator(".loyalty-card")).toHaveCount(0);
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`layout remains usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/?piano=completo");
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
    await page
      .getByRole("button", { name: "Apri la carta cliente a schermo intero" })
      .click();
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
    await page
      .getByRole("button", { name: "Accesso cliente", exact: true })
      .click();
    await expect(
      page.getByLabel("La tua email", { exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    if (width === 390)
      await page.screenshot({
        path: "test-results/access-390.png",
        fullPage: true,
      });
    await page.getByRole("button", { name: "Torna al pannello demo" }).click();
    if (width < 651) {
      await page.getByRole("button", { name: "Apri menu" }).click();
      await page
        .getByRole("button", { name: "QR clienti", exact: true })
        .click();
      await expect(
        page.getByAltText("QR del negozio per l’accesso clienti"),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
  });
}
