import { test, expect } from "@playwright/test";
import { createDemo, STORAGE_KEY } from "../../src/model.mjs";

test("damaged saves are preserved until explicit recovery", async ({
  page,
}) => {
  await page.addInitScript(
    (key) => localStorage.setItem(key, "{broken"),
    STORAGE_KEY,
  );
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Recuperiamo la demo" }),
  ).toBeVisible();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY),
  ).toBe("{broken");
  const download = page.waitForEvent("download");
  await page
    .getByRole("link", { name: "Scarica salvataggio originale" })
    .click();
  expect((await download).suggestedFilename()).toBe(
    "fidelity-salvataggio-originale.txt",
  );
  await page
    .getByRole("button", { name: "Riparti dai dati dimostrativi" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Panoramica", exact: true }),
  ).toBeVisible();
  expect(
    JSON.parse(
      (await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY))!,
    ).customers,
  ).toHaveLength(6);
});

test("mobile navigation traps focus, supports Escape and restores the opener", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?piano=completo");
  const opener = page.getByRole("button", { name: "Apri menu", exact: true });
  await opener.click();
  const menu = page.getByRole("dialog", { name: "Menu del negozio" });
  await expect(
    menu.getByRole("button", { name: "Panoramica", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    menu.getByRole("button", { name: "Confronta pacchetti" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    menu.getByRole("button", { name: "Panoramica", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await expect(opener).toHaveAttribute("aria-expanded", "false");
});

test("communications tabs support arrow keys and have one tab stop", async ({
  page,
}) => {
  await page.goto("/?piano=completo");
  await page
    .getByRole("navigation")
    .getByRole("button", { name: "Comunicazioni", exact: true })
    .click();
  await page.getByRole("tab", { name: "Messaggi", exact: true }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(
    page.getByRole("tab", { name: "Storico", exact: true }),
  ).toBeFocused();
  await expect(
    page.getByRole("tab", { name: "Storico", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(
    page.getByRole("tab", { name: "Messaggi", exact: true }),
  ).toBeFocused();
  await expect(page.locator('[role="tab"][tabindex="0"]')).toHaveCount(1);
});

for (const width of [320, 390, 768, 1440]) {
  test(`presentation review at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 947 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/?piano=completo");
    await page.screenshot({
      path: `test-results/refined-overview-${width}.png`,
      fullPage: true,
    });
    const minus = page.getByRole("button", {
      name: "Rimuovi un timbro a Sofia Bianchi",
    });
    if (width <= 650) {
      const box = await minus.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
    await page
      .getByRole("button", { name: "Dettagli di Sofia Bianchi" })
      .click();
    await expect(
      page.getByRole("region", { name: "Statistiche acquisti cliente" }),
    ).toBeVisible();
    await page.screenshot({
      path: `test-results/refined-customer-${width}.png`,
      fullPage: true,
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("rendering failure offers reload without deleting saved data", async ({
  page,
}) => {
  const saved = JSON.stringify(createDemo());
  await page.addInitScript(
    ({ key, saved }) => {
      localStorage.setItem(key, saved);
      Date.prototype.toLocaleString = () => {
        throw new Error("Rendering unavailable");
      };
    },
    { key: STORAGE_KEY, saved },
  );
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "La pagina si è interrotta" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ricarica la pagina" }),
  ).toBeVisible();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY),
  ).toBe(saved);
});

test("essential secondary labels meet text contrast on their actual surfaces", async ({
  page,
}) => {
  await page.goto("/?piano=completo");
  const ratios = await page.evaluate(() => {
    const rgb = (value: string) =>
      value
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(Number);
    const light = (channels: number[]) =>
      channels
        .map((v) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        })
        .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    return [
      ".customer-name small",
      ".stat-card > small",
      ".activity-row p",
      ".page-footer",
    ].map((selector) => {
      const element = document.querySelector<HTMLElement>(selector)!;
      let surface: HTMLElement | null = element;
      while (
        surface &&
        getComputedStyle(surface).backgroundColor === "rgba(0, 0, 0, 0)"
      )
        surface = surface.parentElement;
      const bg = surface
        ? rgb(getComputedStyle(surface).backgroundColor)
        : [255, 255, 255];
      const a = light(rgb(getComputedStyle(element).color)),
        b = light(bg);
      return {
        selector,
        ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
      };
    });
  });
  for (const result of ratios)
    expect(result.ratio, result.selector).toBeGreaterThanOrEqual(4.5);
});
