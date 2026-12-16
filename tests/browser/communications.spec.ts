import { test, expect, type Page } from "@playwright/test";
import { createDemo, STORAGE_KEY } from "../../src/model.mjs";

async function openCommunications(page: Page) {
  if (
    await page
      .getByRole("button", { name: "Apri menu", exact: true })
      .isVisible()
  )
    await page.getByRole("button", { name: "Apri menu", exact: true }).click();
  await page
    .getByRole("button", { name: "Comunicazioni", exact: true })
    .click();
}

test("message drafts, manual recipients, reusable templates and personalized history persist", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?piano=completo");
  await openCommunications(page);
  await expect(page.locator(".comms-recipient-summary")).toContainText(
    "4 destinatari",
  );
  await expect(page.locator(".comms-recipient-summary")).toContainText(
    "2 esclusi",
  );
  await page
    .getByLabel("Titolo interno", { exact: true })
    .fill("Messaggio di prova");
  await page
    .getByLabel(/^Messaggio/)
    .fill("Ciao {nome}, ti mancano {mancanti} timbri.");
  await expect(page.locator(".comms-bubble")).toContainText(
    "Ciao Sofia, ti mancano 2 timbri.",
  );
  await page
    .getByLabel("Destinatari", { exact: true })
    .selectOption("selected");
  await page.getByRole("checkbox", { name: /^Sofia Bianchi/ }).check();
  await page.getByRole("checkbox", { name: /^Anna Moretti/ }).check();
  await expect(page.locator(".comms-recipient-summary")).toContainText(
    "1 destinatario",
  );
  await expect(page.locator(".comms-recipient-summary")).toContainText(
    "1 escluso",
  );
  await page
    .getByRole("button", { name: "Salva template", exact: true })
    .click();
  await page.getByRole("button", { name: "Salva bozza", exact: true }).click();
  await page.reload();
  await openCommunications(page);
  const row = page
    .locator(".comms-saved-row")
    .filter({ hasText: "Messaggio di prova" });
  await row.getByRole("button", { name: "Modifica", exact: true }).click();
  await expect(
    page.getByRole("checkbox", { name: /^Sofia Bianchi/ }),
  ).toBeChecked();
  await page.getByRole("button", { name: "Simula invio", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("1 messaggio simulato");
  await page
    .getByRole("button", { name: "Conferma simulazione", exact: true })
    .click();
  await page.getByRole("tab", { name: "Storico", exact: true }).click();
  await expect(page.locator(".comms-history-item")).toHaveCount(1);
  await page.locator(".comms-history-item summary").click();
  await expect(page.locator(".comms-history-detail")).toContainText(
    "Ciao Sofia, ti mancano 2 timbri.",
  );
  await expect(page.locator(".comms-history-item")).not.toContainText(
    "Anna Moretti",
  );
  await page.getByRole("tab", { name: "Template", exact: true }).click();
  await expect(
    page.locator(".comms-saved-row").filter({ hasText: "Messaggio di prova" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("saved birthdays and membership dates drive yearly automations without duplicates", async ({
  page,
}) => {
  await page.goto("/?piano=completo");
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  await page
    .getByRole("button", { name: "Modifica dati", exact: true })
    .click();
  await page.getByLabel("Data di nascita", { exact: true }).fill("1995-05-10");
  await page
    .getByLabel("Data di iscrizione", { exact: true })
    .fill("2020-05-10");
  await page
    .getByRole("button", { name: "Salva dati cliente", exact: true })
    .click();
  await openCommunications(page);
  await page.getByRole("tab", { name: /Automazioni/ }).click();
  await page
    .getByLabel("Data di simulazione", { exact: true })
    .fill("2030-05-10");
  await page
    .getByRole("button", { name: "Simula giornata", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Simula giornata", exact: true })
    .click();
  await page.getByRole("tab", { name: "Storico", exact: true }).click();
  await expect(page.locator(".comms-history-item")).toHaveCount(2);
  await page.getByRole("tab", { name: /Automazioni/ }).click();
  const birthday = page.locator(".comms-automation-card").filter({
    has: page.getByRole("heading", {
      name: "Auguri di compleanno",
      exact: true,
    }),
  });
  await birthday.getByRole("button", { name: "Pausa", exact: true }).click();
  await expect(birthday).toContainText("In pausa");
  await page
    .getByLabel("Data di simulazione", { exact: true })
    .fill("2031-05-10");
  await page
    .getByRole("button", { name: "Simula giornata", exact: true })
    .click();
  await page.getByRole("tab", { name: "Storico", exact: true }).click();
  await expect(page.locator(".comms-history-item")).toHaveCount(3);
});

test("templates can be edited and assigned to a new automation", async ({
  page,
}) => {
  await page.goto("/?piano=completo");
  await openCommunications(page);
  await page.getByRole("tab", { name: "Template", exact: true }).click();
  await page
    .getByLabel("Nome template", { exact: true })
    .fill("Messaggio clienti inattivi");
  await page
    .getByLabel(/^Testo del template/)
    .fill("Ciao {nome}, ti aspettiamo da {attivita}.");
  await page
    .getByRole("button", { name: "Salva template", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Modifica template Messaggio clienti inattivi",
      exact: true,
    })
    .click();
  await page
    .getByLabel(/^Testo del template/)
    .fill("Ciao {nome}, la tua raccolta ti aspetta.");
  await page
    .getByRole("button", { name: "Salva template", exact: true })
    .click();
  await page.getByRole("tab", { name: /Automazioni/ }).click();
  await page
    .getByRole("button", { name: "Nuova automazione", exact: true })
    .click();
  await page
    .getByLabel("Nome automazione", { exact: true })
    .fill("Ritorno dopo 45 giorni");
  await page.getByLabel("Evento", { exact: true }).selectOption("inactive");
  await page
    .getByLabel("Template dell’automazione", { exact: true })
    .selectOption({ label: "Messaggio clienti inattivi" });
  await page.getByLabel("Giorni di inattività", { exact: true }).fill("45");
  await page
    .getByLabel("Ora di invio (Europe/Rome)", { exact: true })
    .fill("10:30");
  await page
    .getByRole("button", { name: "Salva automazione", exact: true })
    .click();
  await page.reload();
  await openCommunications(page);
  await page.getByRole("tab", { name: /Automazioni/ }).click();
  const rule = page
    .locator(".comms-automation-card")
    .filter({ hasText: "Ritorno dopo 45 giorni" });
  await expect(rule).toContainText("45 giorni");
  await expect(rule).toContainText("10:30");
});

test("scheduled messages can be cancelled before the simulation runs", async ({
  page,
}) => {
  const future = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
  await page.goto("/?piano=completo");
  await openCommunications(page);
  await page
    .getByLabel("Titolo interno", { exact: true })
    .fill("Campagna da annullare");
  await page
    .getByLabel(/^Messaggio/)
    .fill("Ciao {nome}, il tuo premio è pronto.");
  await page.getByLabel("Destinatari", { exact: true }).selectOption("ready");
  await page.getByRole("radio", { name: "Programma", exact: true }).check();
  await page.getByLabel(/^Data e ora/).fill(`${future}T12:00`);
  await page
    .getByRole("button", { name: "Programma demo", exact: true })
    .click();
  const row = page
    .locator(".comms-saved-row")
    .filter({ hasText: "Campagna da annullare" });
  await expect(row).toContainText("Programmato");
  await row
    .getByRole("button", { name: "Annulla Campagna da annullare", exact: true })
    .click();
  await expect(row).toContainText("Annullato");
  await page.getByRole("tab", { name: /Automazioni/ }).click();
  const pauseButtons = page.getByRole("button", { name: "Pausa", exact: true });
  while (await pauseButtons.count()) await pauseButtons.first().click();
  await page.getByLabel("Data di simulazione", { exact: true }).fill(future);
  await page
    .getByRole("button", { name: "Simula giornata", exact: true })
    .click();
  await page.getByRole("tab", { name: "Storico", exact: true }).click();
  await expect(page.locator(".comms-history-item")).toHaveCount(0);
});

test("older local saves retain cards and do not receive inferred messaging consent", async ({
  page,
}) => {
  const legacy: any = createDemo();
  delete legacy.demoContactsVersion;
  delete legacy.communications;
  for (const c of legacy.customers)
    for (const key of [
      "phone",
      "birthday",
      "whatsappOptIn",
      "whatsappOptInAt",
      "lastVisit",
      "collectionId",
    ])
      delete c[key];
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: STORAGE_KEY, value: JSON.stringify(legacy) },
  );
  await page.goto("/?piano=completo");
  await expect(page.getByLabel("7 timbri su 9")).toBeVisible();
  await openCommunications(page);
  await expect(page.locator(".comms-recipient-summary")).toContainText(
    "0 destinatari",
  );
  await expect(page.locator(".comms-recipient-summary")).toContainText(
    "6 esclusi",
  );
  await page.getByRole("button", { name: "Dettagli", exact: true }).click();
  await expect(page.locator(".comms-recipient-list")).toContainText(
    "Comunicazioni non abilitate",
  );
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    STORAGE_KEY,
  );
  expect(
    saved.customers.every((c: { phone: string }) => c.phone.startsWith("+39")),
  ).toBe(true);
});

for (const width of [320, 390, 1024, 1440])
  test(`communications forms fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/?piano=completo");
    await openCommunications(page);
    await page
      .getByLabel("Titolo interno", { exact: true })
      .fill("Novità per i clienti");
    await page
      .getByLabel(/^Messaggio/)
      .fill("Ciao {nome}, ci sono novità da {attivita}.");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/comms-messages-${width}.png`,
      fullPage: true,
    });
    await page.getByRole("tab", { name: /Automazioni/ }).click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/comms-automations-${width}.png`,
      fullPage: true,
    });
    await page
      .getByRole("button", { name: "Nuova automazione", exact: true })
      .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });

test("customer habits persist, can be cleared and stay off the customer card", async ({
  page,
}) => {
  await page.goto("/?piano=completo");
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  await page
    .getByRole("button", { name: "Modifica dati", exact: true })
    .click();
  await page
    .getByLabel("Acquisti abituali", { exact: true })
    .fill("Prodotto A, una volta al mese");
  await page.getByLabel("Preferenze", { exact: true }).fill("Variante neutra");
  await page
    .getByLabel("Note interne", { exact: true })
    .fill("Avvisare al prossimo riassortimento");
  await page
    .getByRole("button", { name: "Salva dati cliente", exact: true })
    .click();
  await page.reload();
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  await expect(page.locator(".customer-profile-summary")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Modifica dati", exact: true })
    .click();
  await expect(
    page.getByLabel("Acquisti abituali", { exact: true }),
  ).toHaveValue("Prodotto A, una volta al mese");
  await expect(page.getByLabel("Preferenze", { exact: true })).toHaveValue(
    "Variante neutra",
  );
  await expect(page.getByLabel("Note interne", { exact: true })).toHaveValue(
    "Avvisare al prossimo riassortimento",
  );
  await page.getByRole("button", { name: "Annulla", exact: true }).click();
  await page.screenshot({ path: "test-results/customer-profile-desktop.png" });
  await page.getByRole("button", { name: "Apri carta", exact: true }).click();
  await expect(page.locator("body")).not.toContainText(
    "Avvisare al prossimo riassortimento",
  );
  await page.goto("/?piano=completo");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  await page
    .getByRole("button", { name: "Modifica dati", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByLabel("Acquisti abituali", { exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: "test-results/customer-profile-mobile.png" });
  await page.getByLabel("Acquisti abituali", { exact: true }).fill("");
  await page.getByLabel("Preferenze", { exact: true }).fill("");
  await page.getByLabel("Note interne", { exact: true }).fill("");
  await page
    .getByRole("button", { name: "Salva dati cliente", exact: true })
    .click();
  await page.reload();
  await page.getByRole("button", { name: "Dettagli di Sofia Bianchi" }).click();
  await page
    .getByRole("button", { name: "Modifica dati", exact: true })
    .click();
  await expect(
    page.getByLabel("Acquisti abituali", { exact: true }),
  ).toHaveValue("");
  await expect(page.getByLabel("Preferenze", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("Note interne", { exact: true })).toHaveValue(
    "",
  );
});
