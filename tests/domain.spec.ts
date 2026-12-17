import { test, expect } from "@playwright/test";
import { validate, initial, fahren, now } from "../src/model";
import { catalog, after } from "../src/library";
import { daily, stats, suggest, similar } from "../src/engine";
import { search } from "../src/search";
test("all profiles can be saved and restored, categories, no false data", () => {
  const d = initial(catalog),
    pool = [...catalog.values()];
  expect(d.wears).toHaveLength(0);
  expect(
    Object.values(d.items).every(
      (i) =>
        i.price == null &&
        i.size == null &&
        i.rating == null &&
        i.remaining == null,
    ),
  ).toBeTruthy();
  expect(catalog.size).toBe(1480);
  expect(after(d.items.escada.p)).toBeTruthy();
  expect(d.items.gold.p.type).toBe("Eau de Parfum Intense");
  expect(() => validate({ ...d, version: 2 })).toThrow();
  expect(() =>
    validate({ ...d, wears: [{ id: "w", f: "missing", at: now() }] }),
  ).toThrow();
  const results = suggest(pool, Object.values(d.items), d);
  expect(results.length).toBeGreaterThan(20);
  expect(
    results.every(
      (x) => ["Men", "Unisex"].includes(x.p.gender) && !d.items[x.p.id],
    ),
  ).toBeTruthy();
  expect(pool.some((x) => x.gender === "Women")).toBeTruthy();
  console.log(
    "Categories",
    Object.fromEntries(
      ["Men", "Unisex", "Women", "Unknown"].map((g) => [
        g,
        pool.filter((p) => p.gender === g).length,
      ]),
    ),
  );
  for (const p of pool)
    d.items[p.id] = { p, owned: true, fav: false, wish: false };
  expect(Object.keys(validate(d).items)).toHaveLength(pool.length);
});
test("year-round eligibility, no implicit repeat or compliment weight, rotation optional", () => {
  const d = initial(catalog),
    items = Object.values(d.items);
  for (const month of [0, 3, 6, 9]) {
    for (const temp of [-20, 15, 35]) {
      const picks = daily(items, d, temp, "", month);
      expect(picks.map((x) => x.p.id)).toContain(fahren);
      expect(picks).toHaveLength(3);
      expect(picks.some((x) => after(x.p))).toBeFalsy();
    }
  }
  const before = daily(items, d)[0];
  for (let i = 0; i < 5; i++)
    d.wears.push({ id: "w" + i, f: fahren, at: now(), compliments: 10 });
  expect(daily(items, d)[0].score).toEqual(before.score);
  d.prefs.rotate = true;
  expect(daily(items, d).find((r) => r.p.id === fahren)!.score).toBeLessThan(
    before.score,
  );
});
test("keyword exclusions, weighted similarity and missing measurements", () => {
  const d = initial(catalog),
    pool = [...catalog.values()];
  const found = search(pool, "woody without vanilla", pool);
  expect(found.length).toBeGreaterThan(10);
  expect(found.every((x) => !x.notes.includes("Vanilla"))).toBeTruthy();
  expect(similar(d.items[fahren].p, d.items[fahren].p)).toBeCloseTo(1);
  expect(stats(d.items.gold, []).cost).toBeUndefined();
  expect(stats(d.items.gold, []).left).toBeUndefined();
  expect(stats(d.items.gold, []).eta).toBeUndefined();
});
