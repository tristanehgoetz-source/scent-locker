import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { catalog } from "../src/library";
import { matchPhoto } from "../src/photos";
import images from "../src/photos.json" with { type: "json" };
const click = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).first().click();
const expectLoaded = async (p: Page, selector: string) => {
  const img = p.locator(selector).first();
  await expect(img).toHaveClass("loaded");
  await expect
    .poll(() => img.evaluate((e) => (e as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
};
test("licensed local variants match the edition and have valid image data", async ({
  page,
}) => {
  await page.clock.setFixedTime("2026-01-15T12:00:00");
  await page.goto("./");
  const ids = Object.keys(images);
  for (const id of ids) {
    const p = catalog.get(id)!;
    const entry = matchPhoto(p)!;
    expect(entry.source).toMatch(/^https:\/\//);
    expect(entry.terms).toMatch(/^https:\/\//);
    expect(entry.credit).toBeTruthy();
    expect(matchPhoto({ ...p, type: "Other" })).toBeUndefined();
    expect(matchPhoto({ ...p, brand: "Other" })).toBeUndefined();
    expect(matchPhoto({ ...p, name: "Other" })).toBeUndefined();
  }
  const widths = await page.evaluate(
    async (ids) =>
      Promise.all(
        ids.flatMap((id) =>
          ["", "-sm"].map(async (suffix) => {
            const img = new Image();
            img.src = "./photos/" + id + suffix + ".webp";
            await img.decode();
            return img.naturalWidth;
          }),
        ),
      ),
    ids,
  );
  expect(widths.every((w) => w > 0 && w <= 1280)).toBeTruthy();
  for (const id of ["rococo", "escada", "gold", "dior-fahrenheit-parfum"])
    expect(matchPhoto(catalog.get(id)!)).toBeUndefined();
});
test("failed large image uses thumbnail and complete failure falls back to the emblem", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    serviceWorkers: "block",
  });
  const page = await context.newPage();
  await page.route("**/photos/dior-fahrenheit-toilette.webp", (r) => r.abort());
  await page.clock.setFixedTime("2026-01-15T12:00:00");
  await page.goto("./");
  await expectLoaded(page, ".scene img");
  await expect(page.locator(".scene img")).toHaveAttribute("src", /-sm.webp$/);
  await page.route("**/photos/dior-fahrenheit-toilette-sm.webp", (r) =>
    r.abort(),
  );
  await page.reload();
  await expect(page.locator(".scene .neutral")).toHaveCount(1);
  await expect(page.locator(".cards .neutral")).toHaveCount(4);
  await click(page, "View details");
  await expect(page.locator("dialog .intro .neutral")).toHaveCount(1);
  await context.close();
});
test("saved local photos survive reload, backup, removal and restoration", async ({
  page,
}) => {
  await page.clock.setFixedTime("2026-01-15T12:00:00");
  await page.goto("./");
  await page.locator(".card").nth(1).locator("button").first().click();
  await click(page, "Edit");
  await page.locator("summary").filter({ hasText: "Bottle photo" }).click();
  const file = page.locator("input[type=file]");
  await file.setInputFiles({
    name: "broken.png",
    mimeType: "image/png",
    buffer: Buffer.from("not a png"),
  });
  await expect(page.locator("[role=alert]")).toBeVisible();
  await file.setInputFiles("public/icon512.png");
  await expect(page.locator("dialog img")).toHaveAttribute(
    "src",
    /^data:image\/jpeg;base64,/,
  );
  await click(page, "Save fragrance");
  await expect(page.locator("dialog")).toContainText("Your bottle photo");
  await page.reload();
  await expectLoaded(page, ".card:nth-child(2) img");
  await click(page, "Settings");
  const pending = page.waitForEvent("download");
  await click(page, "Export backup");
  const backup = readFileSync(await (await pending).path());
  expect(JSON.parse(backup.toString()).items.rococo.photo).toMatch(
    /^data:image\/jpeg;base64,/,
  );
  await click(page, "Close");
  await page.locator(".card").nth(1).locator("button").first().click();
  await click(page, "Edit");
  await page.locator("summary").filter({ hasText: "Bottle photo" }).click();
  page.once("dialog", (d) => d.accept());
  await click(page, "Remove photo");
  await click(page, "Save fragrance");
  await expect(page.locator("dialog .intro .neutral")).toHaveCount(1);
  await click(page, "Close");
  await click(page, "Settings");
  page.once("dialog", (d) => d.accept());
  await page.locator("input[type=file]").setInputFiles({
    name: "locker.json",
    mimeType: "application/json",
    buffer: backup,
  });
  await expectLoaded(page, ".card:nth-child(2) img");
  await page
    .locator(".alternatives button")
    .filter({ hasText: "Rococo for Men" })
    .click();
  await expectLoaded(page, ".scene img");
});
test("offline originals, Discover thumbnails, detail, comparison and journal", async ({
  page,
  context,
}) => {
  await page.clock.setFixedTime("2026-01-15T12:00:00");
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expectLoaded(page, ".scene img");
  await click(page, "Log wear · Fahrenheit");
  await click(page, "Save wear");
  await click(page, "Journal");
  await expectLoaded(page, ".product img");
  await click(page, "Discover");
  await expectLoaded(page, ".results .product img");
  await expect(page.locator(".results .product img").first()).toHaveAttribute(
    "src",
    /-sm.webp$/,
  );
  await click(page, "Compare Libre");
  await click(page, "Compare (1)");
  await expectLoaded(page, ".comparison img");
  await click(page, "Close");
  await page.locator(".results .product button").first().click();
  await expectLoaded(page, "dialog .intro img");
  await expect(page.locator("dialog")).toContainText(
    "Open Beauty Facts contributors",
  );
});
