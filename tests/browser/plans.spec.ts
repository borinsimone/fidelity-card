import { test, expect, type Page } from "@playwright/test";
import { STORAGE_KEY } from "../../src/model.mjs";
const cases = [
  {
    id: "carta",
    label: "Carta",
    communications: false,
    records: false,
  },
  {
    id: "comunicazioni",
    label: "Comunicazioni",
    communications: true,
    records: false,
  },
  {
    id: "schede",
    label: "Carta + Schede clienti",
    communications: false,
    records: true,
  },
  {
    id: "completo",
    label: "Completo",
    communications: true,
    records: true,
  },
];
async function select(page: Page, label: string) {
  const plan = cases.find((option) => option.label === label)!;
  const menu = page.getByRole("button", { name: "Apri menu", exact: true });
  if (
    (await menu.isVisible()) &&
    !(await page
      .locator(".sidebar")
      .evaluate((el) => el.classList.contains("open")))
  )
    await menu.click();
  await page
    .getByRole("combobox", { name: "Pacchetto demo", exact: true })
    .selectOption(plan.id);
}
async function saved(page: Page) {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    STORAGE_KEY,
  );
}
for (const plan of cases)
  test(`${plan.label}: only included modules and contact fields are available`, async ({
    page,
  }) => {
    await page.goto(`/?piano=${plan.id}`);
    const nav = page.getByRole("navigation", {
      name: "Navigazione principale",
    });
    await expect(
      nav.getByRole("button", { name: "Comunicazioni", exact: true }),
    ).toHaveCount(plan.communications ? 1 : 0);
    await expect(
      page.getByRole("combobox", { name: "Pacchetto demo", exact: true }),
    ).toHaveValue(plan.id);
    await page
      .getByRole("button", {
        name: `${plan.records ? "Dettagli" : "Dati"} di Sofia Bianchi`,
      })
      .click();
    if (plan.records) {
      await expect(
        page.getByRole("button", { name: "Nuovo acquisto", exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("region", { name: "Statistiche acquisti cliente" }),
      ).toBeVisible();
      await expect(page.locator(".purchase-history-item")).toHaveCount(3);
      await page
        .getByRole("button", { name: "Modifica dati", exact: true })
        .click();
    } else {
      await expect(
        page.getByRole("button", { name: "Nuovo acquisto", exact: true }),
      ).toHaveCount(0);
      await expect(
        page.getByRole("region", { name: "Statistiche acquisti cliente" }),
      ).toHaveCount(0);
    }
    await expect(
      page.getByLabel("Data di nascita", { exact: true }),
    ).toHaveCount(plan.communications ? 1 : 0);
    await expect(
      page.getByRole("checkbox", { name: /Comunicazioni WhatsApp abilitate/ }),
    ).toHaveCount(plan.communications ? 1 : 0);
    await expect(
      page.getByLabel("Acquisti abituali", { exact: true }),
    ).toHaveCount(plan.records ? 1 : 0);
    await page.getByRole("button", { name: "Annulla", exact: true }).click();
    if (plan.communications) {
      await nav
        .getByRole("button", { name: "Comunicazioni", exact: true })
        .click();
      await expect(
        page.getByRole("tab", { name: /Automazioni/ }),
      ).toBeVisible();
    }
  });

test("switching packages preserves sales, stamps, campaigns and hidden profile fields", async ({
  page,
}) => {
  await page.goto("/?piano=completo");
  await page
    .getByRole("button", { name: "Aggiungi un timbro a Sofia Bianchi" })
    .click();
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  await page
    .getByRole("button", { name: "Modifica dati", exact: true })
    .click();
  await page
    .getByLabel("Note interne", { exact: true })
    .fill("Nota riservata di prova");
  await page
    .getByRole("button", { name: "Salva dati cliente", exact: true })
    .click();
  const before = await saved(page);
  await select(page, "Carta");
  await expect(
    page.getByRole("heading", { name: "Panoramica", exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/piano=carta/);
  await page.getByRole("button", { name: "Dati di Sofia Bianchi" }).click();
  await page
    .getByRole("button", { name: "Salva dati cliente", exact: true })
    .click();
  const after = await saved(page);
  expect(after.customers).toEqual(before.customers);
  expect(after.purchases).toEqual(before.purchases);
  expect(after.communications).toEqual(before.communications);
  await select(page, "Comunicazioni");
  await page
    .getByRole("navigation")
    .getByRole("button", { name: "Comunicazioni", exact: true })
    .click();
  await select(page, "Carta + Schede clienti");
  await expect(
    page.getByRole("heading", { name: "Panoramica", exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("navigation")
      .getByRole("button", { name: "Comunicazioni", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  await expect(page.locator(".customer-loyalty-summary")).toContainText("8");
  await page.reload();
  await expect(
    page.getByRole("combobox", { name: "Pacchetto demo", exact: true }),
  ).toHaveValue("schede");
  await page.goBack();
  await expect(
    page.getByRole("combobox", { name: "Pacchetto demo", exact: true }),
  ).toHaveValue("comunicazioni");
});

test("base is the default, invalid packages fall back safely, customer portal preserves the selected package", async ({
  page,
}) => {
  await page.goto("/?piano=sconosciuto");
  await expect(
    page.getByRole("combobox", { name: "Pacchetto demo", exact: true }),
  ).toHaveValue("carta");
  await select(page, "Carta + Schede clienti");
  await page
    .getByRole("button", { name: "Accesso cliente", exact: true })
    .click();
  await expect(page).toHaveURL(/piano=schede/);
  await expect(
    page.getByRole("region", { name: "Selezione pacchetto demo" }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Torna al pannello demo", exact: true })
    .click();
  await expect(
    page.getByRole("combobox", { name: "Pacchetto demo", exact: true }),
  ).toHaveValue("schede");
  await page
    .getByRole("button", { name: "Apri la carta cliente a schermo intero" })
    .click();
  await expect(page).toHaveURL(/piano=schede/);
  await expect(
    page.getByRole("region", { name: "Selezione pacchetto demo" }),
  ).toHaveCount(0);
});

for (const width of [320, 390, 1440])
  test(`package selector and comparison fit at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width < 650 ? 844 : 947 });
    await page.goto("/");
    await expect(
      page.getByRole("combobox", { name: "Pacchetto demo", exact: true }),
    ).toHaveValue("carta");
    for (const plan of cases) {
      await select(page, plan.label);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await expect(
      page.getByRole("region", { name: "Selezione pacchetto demo" }),
    ).not.toContainText(/€|attivazione|canone/i);
    await page.screenshot({
      path: `test-results/packages-${width}.png`,
      fullPage: true,
    });
    if (
      await page
        .getByRole("button", { name: "Apri menu", exact: true })
        .isVisible()
    )
      await page
        .getByRole("button", { name: "Apri menu", exact: true })
        .click();
    await expect
      .poll(async () =>
        Math.round((await page.locator(".sidebar").boundingBox())!.x),
      )
      .toBe(0);
    const compare = page
      .locator(".sidebar-bottom")
      .getByRole("button", { name: "Confronta pacchetti", exact: true });
    await expect(
      page
        .locator("main")
        .getByRole("region", { name: "Selezione pacchetto demo" }),
    ).toHaveCount(0);
    const selectorBox = await page
      .locator(".sidebar-bottom .plan-selector")
      .boundingBox();
    const compareBox = await compare.boundingBox();
    expect(selectorBox!.y + selectorBox!.height).toBeLessThanOrEqual(
      compareBox!.y,
    );
    await page.screenshot({
      path: `test-results/sidebar-demo-controls-${width}.png`,
    });
    const accountBox = await page.locator(".account").boundingBox();
    expect(compareBox!.y + compareBox!.height).toBeLessThanOrEqual(
      accountBox!.y,
    );
    await expect(
      page
        .getByRole("region", { name: "Selezione pacchetto demo" })
        .getByRole("button", { name: "Confronta pacchetti", exact: true }),
    ).toHaveCount(0);
    await compare.click();
    await expect(
      page.getByRole("dialog", { name: "Confronta i pacchetti" }),
    ).toBeVisible();
    await expect(
      page.getByRole("rowheader", {
        name: "Schede cliente e registrazione acquisti",
        exact: true,
      }),
    ).toBeVisible();
    expect(
      await page
        .getByRole("dialog")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await expect(page.getByRole("dialog")).not.toContainText(
      /€|attivazione|canone/i,
    );
    await page.screenshot({
      path: `test-results/packages-comparison-${width}.png`,
    });
    await page.getByRole("tab", { name: "Prezzi", exact: true }).click();
    const pricing = page.getByRole("tabpanel", { name: "Prezzi", exact: true });
    for (const [label, monthly, setup] of [
      ["Carta", 60, 390],
      ["Comunicazioni", 75, 490],
      ["Carta + Schede clienti", 75, 490],
      ["Completo", 90, 590],
    ] as const) {
      const card = pricing.getByRole("article", {
        name: `Prezzo ${label}`,
        exact: true,
      });
      await expect(card.locator(".plan-price-monthly")).toContainText(
        `${monthly} €`,
      );
      await expect(card.locator(".plan-price-setup")).toContainText(
        `${setup} €`,
      );
    }
    expect(
      await page
        .getByRole("dialog")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/packages-prices-${width}.png`,
    });
    await page.getByRole("tab", { name: "Prezzi", exact: true }).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(
      page.getByRole("tab", { name: "Funzionalità", exact: true }),
    ).toBeFocused();
    await expect(
      page.getByRole("tabpanel", { name: "Funzionalità", exact: true }),
    ).not.toContainText(/€|attivazione|canone/i);
    await page
      .getByRole("button", { name: "Chiudi finestra", exact: true })
      .click();
    await expect(
      page.getByRole("region", { name: "Selezione pacchetto demo" }),
    ).not.toContainText(/€|attivazione|canone/i);
  });

test("purchase entries are hidden from the base activity log and reappear with customer records", async ({
  page,
}) => {
  await page.goto("/?piano=completo");
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  await page
    .getByRole("button", { name: "Nuovo acquisto", exact: true })
    .click();
  await page
    .getByLabel("Prodotto o servizio 1", { exact: true })
    .fill("Prodotto riservato al gestionale");
  await page
    .getByRole("button", { name: "Salva acquisto e timbri", exact: true })
    .click();
  const before = await saved(page);
  await select(page, "Carta");
  await page
    .getByRole("navigation")
    .getByRole("button", { name: "Attività", exact: true })
    .click();
  await expect(page.locator(".history-panel")).not.toContainText(
    "Prodotto riservato al gestionale",
  );
  await expect(page.locator(".history-panel .activity-row")).toHaveCount(
    before.movements.filter((m: { type: string }) => m.type !== "purchase")
      .length,
  );
  await select(page, "Carta + Schede clienti");
  await expect(page.locator(".history-panel")).toContainText(
    "Acquisto registrato",
  );
  expect((await saved(page)).purchases).toEqual(before.purchases);
});
