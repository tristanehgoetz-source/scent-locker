import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
function tools(p: Page) {
  const button = (name: string) => p.getByRole("button", { name, exact: true }),
    click = (name: string) => button(name).first().click(),
    tab = (name: string) =>
      p.locator("nav").getByText(name, { exact: true }).click(),
    field = (name: string) => p.locator('[name="' + name + '"]');
  return { button, click, tab, field };
}
test.beforeEach(async ({ page: p }) => {
  p.on("pageerror", (e) => {
    throw e;
  });
  await p.clock.setFixedTime("2026-01-15T12:00:00");
  await p.goto("./");
  await expect(p.locator("h1")).toBeVisible();
});
test("starter editions, favourites, recommendations, manual temperature and unavailable service", async ({
  page: p,
}) => {
  const { click, button, field } = tools(p);
  const cards = p.locator(".card");
  await expect(cards).toHaveCount(4);
  for (const [i, s] of [
    "FahrenheitEau de Toilette",
    "Rococo for MenEau de Toilette",
    "The One for Men GoldEau de Parfum Intense",
    "Pour HommeAprès Rasage",
  ].entries())
    await expect(cards.nth(i)).toContainText(s);
  await expect(button("Favourite Fahrenheit")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await p.route("https://geocoding-api.open-meteo.com/**", (r) => r.abort());
  await p.locator(".weather").click();
  await field("city").fill("Toronto");
  await click("Search");
  await expect(p.locator("dialog")).toContainText("unavailable");
  await field("temp").fill("32");
  await click("Save conditions");
  await expect(p.locator(".heroCopy")).toContainText("Keep it light");
  await click("Adjust picks");
  await expect(p.locator("dialog .product")).toHaveCount(4);
  await expect(p.locator("dialog .product").last()).toContainText(
    "For after shaving",
  );
  await click("Close");
  await expect(p.locator(".title")).toContainText("Rococo");
  await click("Next pick");
  await expect(p.locator(".title")).toContainText("Fahrenheit");
});
test("wear creation persists across closing, editing, insights, deleting and full backup restore", async ({
  page: p,
  context,
}) => {
  await tools(p).click("Log wear · Fahrenheit");
  await tools(p).click("Save wear");
  await expect(p.locator("dialog")).toHaveCount(0);
  const base = p.url();
  await p.close();
  const page = await context.newPage();
  await page.clock.setFixedTime("2026-01-15T12:00:00");
  await page.goto(base);
  const { tab, click, field } = tools(page);
  await tab("Journal");
  await page.locator(".product button").first().click();
  await field("sprays").fill("2");
  await field("hours").fill("6");
  await field("memo").fill("Test record");
  await click("Save changes");
  await expect(page.locator("main")).toContainText("Test record");
  await click("Calendar");
  await expect(page.locator(".calendar i")).toHaveCount(1);
  await click("Insights");
  await click("Longevity");
  await expect(page.locator(".chart")).toContainText("6 h");
  await click("Settings");
  const exported = page.waitForEvent("download");
  await click("Export backup");
  const path = await (await exported).path();
  const data = JSON.parse(readFileSync(path, "utf8"));
  expect(data.wears[0].sprays).toBe(2);
  await click("Close");
  await click("Timeline");
  await page.locator(".product button").first().click();
  page.once("dialog", (d) => d.accept());
  await click("Delete wear");
  await expect(page.locator("main")).toContainText("No wears");
  await click("Settings");
  page.once("dialog", (d) => d.accept());
  await page.locator("input[type=file]").setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(data)),
  });
  await expect(page.locator("main")).toContainText("Test record");
  await click("Settings");
  page.once("dialog", (d) => d.accept());
  await page.locator("input[type=file]").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":300}'),
  });
  await click("Close");
  await page.reload();
  await expect(page.locator("main")).toContainText("Test record");
});
test("custom bottle and calculations, removal, add from library, category defaults", async ({
  page: p,
}) => {
  const { click, field, tab } = tools(p);
  await tab("Locker");
  await click("Add fragrance");
  await click("Create custom fragrance");
  await field("name").fill("Sample");
  await field("brand").fill("Personal");
  await p.getByText("Bottle tracking").click();
  for (const [k, n] of Object.entries({
    size: 50,
    perMl: 10,
    price: 100,
    prior: 20,
  }))
    await field(k).fill(String(n));
  await click("Save fragrance");
  await p
    .locator(".card")
    .filter({ hasText: "Sample" })
    .locator("button")
    .first()
    .click();
  await expect(p.locator("dialog")).toContainText("48.0 ml");
  await click("Log wear · Sample");
  await field("sprays").fill("2");
  await click("Save wear");
  await expect(p.locator("dialog")).toContainText("CAD 0.40");
  await click("Edit");
  await field("memo").fill("Personal record");
  await click("Save fragrance");
  await expect(p.locator("dialog")).toContainText("Personal record");
  p.once("dialog", (d) => d.accept());
  await click("Remove from locker");
  await expect(p.locator(".card")).toHaveCount(4);
  await click("Settings");
  expect(
    await p
      .locator("input[name=group]:checked")
      .evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value)),
  ).toEqual(["Men", "Unisex"]);
  await expect(field("rotate")).not.toBeChecked();
  await click("Close");
  await tab("Discover");
  await expect(p.locator("main")).toContainText("1,481 fragrances");
  await click("Filters");
  await p.getByLabel("gender", { exact: true }).selectOption("Women");
  await expect(p.locator(".results")).toContainText("Libre");
  await click("Wishlist Libre");
  await click("Wishlist");
  await expect(p.locator(".results .product")).toHaveCount(1);
  await click("Add Libre");
  await tab("Locker");
  await expect(p.locator(".card")).toHaveCount(5);
});
test("search, comparison, description matching and category opt-in", async ({
  page: p,
}) => {
  const { click, tab } = tools(p);
  await tab("Discover");
  const q = p.getByRole("searchbox");
  const start = Date.now();
  await q.fill("Farenheit");
  await expect(p.locator(".results")).toContainText("Fahrenheit");
  console.log("Search interaction ms", Date.now() - start);
  await click("Compare Fahrenheit");
  await click("Compare Fahrenheit Parfum");
  await click("Compare (2)");
  await expect(p.locator(".comparison>div")).toHaveCount(2);
  await click("Close");
  for (const phrase of [
    "Fresh, summery and not too sweet",
    "Dark, leathery and sophisticated",
    "Something similar to Fahrenheit",
    "Woody with a little vanilla",
    "Clean everyday fragrance",
  ]) {
    await q.fill(phrase);
    await p.waitForTimeout(150);
    expect(await p.locator(".results .product").count()).toBeGreaterThan(0);
  }
  await click("For you");
  await q.fill("Libre");
  await expect(p.locator(".results .product")).toHaveCount(0);
  await click("Settings");
  await p.getByLabel("Women", { exact: true }).check();
  await click("Save preferences");
  await expect(p.locator(".results")).toContainText("Libre");
});
test("layering, longevity comparisons and note preferences", async ({
  page: p,
}) => {
  const { click, tab, field } = tools(p);
  await tab("Lab");
  await click("New test");
  await field("memo").fill("Experiment A");
  await click("Save test");
  await expect(p.locator("main")).toContainText("Experiment A");
  await click("Longevity");
  for (const s of ["Skin", "Clothing"]) {
    await click("New test");
    await field("surface").selectOption(s);
    await field("hours").fill("5");
    await click("Save test");
    await expect(p.locator("form")).toHaveCount(0);
  }
  await expect(p.locator(".chart button")).toHaveCount(2);
  await click("Note encyclopedia");
  await p.getByRole("searchbox").fill("Bergamot");
  await p.locator(".notes button").first().click();
  await field("pref").selectOption("Like");
  await click("Save note");
  await expect(p.locator(".notes")).toContainText("Like");
});
test("desktop and mobile layout, no horizontal overflow", async ({
  page: p,
}) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 850 });
    for (const tab of ["Home", "Locker", "Discover", "Journal", "Lab"]) {
      await tools(p).tab(tab);
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
        tab,
      ).toBeLessThanOrEqual(width);
    }
  }
});
test("offline and production worker upgrade retain data under a subdirectory", async ({
  page: p,
  context,
  request,
}) => {
  const { click, tab } = tools(p);
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await click("Log wear · Fahrenheit");
  await click("Save wear");
  await tab("Journal");
  await context.setOffline(true);
  await p.reload();
  await expect(p.locator(".product")).toContainText("Fahrenheit");
  await tab("Discover");
  await expect(p.locator("main")).toContainText("1,480 fragrances");
  await tab("Home");
  await expect(p.locator(".title")).toContainText("Gold");
  await p
    .locator(".alternatives button")
    .filter({ hasText: "Fahrenheit" })
    .click();
  await expect(p.locator(".scene img")).toHaveJSProperty("complete", true);
  await context.setOffline(false);
  await request.get("/upgrade");
  await p.evaluate(async () => {
    await (await navigator.serviceWorker.ready).update();
  });
  await click("Settings");
  await click("Apply update");
  await p.waitForFunction(async () =>
    (await caches.keys()).some((s) => s.includes("updated-")),
  );
  await expect(p.locator("dialog")).toHaveCount(0);
  await tab("Journal");
  await expect(p.locator(".product")).toContainText("Fahrenheit");
});
test("stale tabs cannot overwrite more recent changes", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  await other.goto(page.url());
  await expect(other.locator(".card")).toHaveCount(4);
  await tools(page).click("Log wear · Fahrenheit");
  await tools(page).click("Save wear");
  await expect(page.locator("dialog")).toHaveCount(0);
  // The native alert can block completion of the click itself.
  const [message] = await Promise.all([
    other.waitForEvent("dialog").then(async (dialog) => {
      const text = dialog.message();
      await dialog.accept();
      return text;
    }),
    tools(other).click("Favourite Fahrenheit"),
  ]);
  expect(message).toContain("Another tab");
  await other.reload();
  await tools(other).tab("Journal");
  await expect(other.locator(".product")).toContainText("Fahrenheit");
});
test("non-app navigations return the requested resource", async ({ page }) => {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.goto("./NOTICE.txt");
  await expect(page.locator("body")).toContainText(
    "Creative Commons Attribution 4.0",
  );
});
