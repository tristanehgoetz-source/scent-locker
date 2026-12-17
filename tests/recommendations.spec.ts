import { test, expect } from "@playwright/test";
import { initial, fahren, type Data } from "../src/model";
import { catalog } from "../src/library";
import { daily } from "../src/engine";
import { blank } from "../src/editions";

const today = new Date(2026, 0, 15, 12);
const rank = (d: Data, temp?: number, weather = "", month = 0) =>
  daily(Object.values(d.items), d, temp, weather, month, today);
const picks = (...args: Parameters<typeof rank>) =>
  rank(...args).filter((r) => r.recommended);
const wear = (d: Data, f: string, at = "2026-01-15T09:00") =>
  d.wears.push({ id: String(d.wears.length), f, at });

test("all three starter scents can lead, and the favourite stays available", () => {
  const d = initial(catalog);
  const winners = new Set<string>();
  for (const [occasion, temp, weather, expected] of [
    ["Everyday", -8, "Snow", fahren],
    ["Work", 32, "Clear", "rococo"],
    ["Date night", 10, "Rain", "gold"],
    ["Formal", 16, "", "gold"],
    ["Relaxing", 25, "Sunny", "rococo"],
    ["Outdoors", 4, "Fog", fahren],
  ] as const) {
    d.prefs.occasion = occasion;
    const top = picks(d, temp, weather);
    expect(top[0].p.id, occasion).toBe(expected);
    winners.add(top[0].p.id);
    expect(top.length).toBeLessThanOrEqual(3);
    expect(top.every((r) => r.why.includes(temp + "°C"))).toBe(true);
    expect(
      rank(d, temp, weather)
        .map((r) => r.p.id)
        .sort(),
    ).toEqual([fahren, "gold", "rococo"]);
  }
  expect(winners.size).toBe(3);
});

test("season, hemisphere, weather, intensity and setting change close calls", () => {
  const d = initial(catalog);
  expect(picks(d)[0].p.id).toBe(fahren);
  expect(picks(d, undefined, "", 6)[0].p.id).toBe("rococo");
  d.prefs.coords = [-33, 151];
  expect(picks(d)[0].p.id).toBe("rococo");
  expect(picks(d, -5, "Snow")[0].p.id).toBe(fahren);
  delete d.prefs.coords;
  expect(picks(d, 20, "Rain")[0].p.id).toBe(fahren);
  expect(picks(d, 20, "Clear")[0].p.id).toBe("rococo");
  d.prefs.intensity = "Subtle";
  expect(picks(d, 17)[0].p.id).toBe("rococo");
  d.prefs.intensity = "Bold";
  expect(picks(d, 10)[0].p.id).toBe("gold");
  d.prefs.intensity = "Balanced";
  d.prefs.place = "Indoors";
  d.prefs.occasion = "Work";
  expect(picks(d, -10)[0].p.id).toBe("rococo");
  d.prefs.unit = "F";
  expect(picks(d, 30)[0].why).toContain("86°F");
});

test("recent use favours rested close matches, with decay, stable ties and no future influence", () => {
  const d = initial(catalog);
  const choose = () => picks(d, 18).map((r) => r.p.id);
  const original = choose();
  expect(original).toEqual([fahren, "rococo", "gold"]);
  wear(d, fahren, "2026-01-15T13:00");
  wear(d, fahren, "2026-01-08T11:00");
  expect(choose()).toEqual(original);
  wear(d, fahren);
  expect(choose()[0]).toBe("rococo");
  expect(picks(d, 18)[0].why).toContain("Less worn");
  wear(d, "rococo");
  expect(choose()[0]).toBe("gold");
  wear(d, "gold");
  expect(choose()).toEqual(original);
  d.wears = [];
  wear(d, fahren, "2026-01-14T20:00");
  expect(choose()[0]).toBe("rococo");
  d.wears[0].at = "2026-01-09T20:00";
  expect(choose()[0]).toBe(fahren);
});

test("extra rotation can shift near ties but never promotes a poor hot workday match", () => {
  const d = initial(catalog);
  d.prefs.occasion = "Work";
  wear(d, "rococo");
  expect(picks(d, 18)[0].p.id).toBe("rococo");
  d.prefs.rotate = true;
  expect(picks(d, 18)[0].p.id).toBe(fahren);
  for (let n = 0; n < 12; n++) wear(d, "rococo");
  d.prefs.intensity = "Subtle";
  expect(picks(d, 33, "Clear", 6).map((r) => r.p.id)).toEqual(["rococo"]);
  expect(rank(d, 33, "Clear", 6)).toHaveLength(3);
});

test("stored characteristics, preferences and enjoyment guide custom bottles without mutating data", () => {
  const d = initial(catalog);
  for (const i of Object.values(d.items)) i.owned = false;
  for (const id of ["a", "b", "c", "d", "e", "f"]) {
    d.items[id] = {
      owned: true,
      fav: false,
      wish: false,
      p: {
        ...blank,
        id,
        name: id,
        brand: "Personal",
        notes: [id],
        accords: ["fresh"],
        type: "Eau de Toilette",
      },
    };
  }
  d.items.a.p.type = "After-shave";
  d.items.a.fav = true;
  d.items.b.remaining = 0;
  d.items.c.rating = 1;
  d.tastes.f = { pref: "Like", memo: "" };
  expect(picks(d, 19)[0].p.id).toBe("f");
  d.items.e.photo = "data:image/jpeg;base64,/9j/AA==";
  d.wears.push({
    id: "past",
    f: "e",
    at: "2025-12-01T10:00",
    temp: 19,
    occasion: "Everyday",
    enjoy: 5,
  });
  const snapshot = JSON.stringify(d);
  expect(picks(d, 19).map((r) => r.p.id)).toEqual(["e", "f", "d"]);
  expect(picks(d, 19)[0].why).toContain("enjoyed");
  expect(JSON.stringify(d)).toEqual(snapshot);
  d.items.c.rating = 4;
  expect(picks(d, 19)).toHaveLength(3);
  expect(rank(d, 19)).toHaveLength(5);
  for (const i of Object.values(d.items)) i.owned = i.p.id === "a";
  expect(rank(d)).toEqual([]);
});

test("Home shows distinct explained picks and keeps aftershaves and other choices separate", async ({
  page,
}) => {
  await page.clock.setFixedTime("2026-01-15T12:00:00");
  await page.goto("./");
  const title = page.locator(".title h2");
  const alternatives = page.locator(".alternatives button");
  await expect(title).toHaveText("Fahrenheit");
  await expect(alternatives).toHaveCount(2);
  await expect(alternatives.locator("span")).toHaveText([
    /patchouli/,
    /ginger/i,
  ]);
  await alternatives.first().click();
  await expect(title).toHaveText("The One for Men Gold");
  await page.locator(".weather").click();
  await page.locator("[name=temp]").fill("33");
  await page.getByText("Save conditions").click();
  await expect(title).toHaveText("Rococo for Men");
  await expect(alternatives).toHaveCount(1);
  await page.locator(".controls select").selectOption("Work");
  await expect(alternatives).toHaveCount(0);
  await expect(page.getByLabel("Next pick")).toHaveCount(0);
  await page.getByText("Adjust picks").click();
  await expect(page.getByRole("region", { name: "Aftershaves" })).toContainText(
    "Après Rasage",
  );
  await expect(
    page.getByRole("region", { name: "Other fragrances" }),
  ).toContainText("Fahrenheit");
  await expect(page.locator("dialog .product")).toHaveCount(4);
});
