import { test, expect } from "@playwright/test";
test("city and forecast success, unit conversion, failure fallback and location removal", async ({
  page: p,
}) => {
  await p.route("https://geocoding-api.open-meteo.com/**", (r) =>
    r.fulfill({
      json: {
        results: [
          {
            name: "Toronto",
            country: "Canada",
            latitude: 43.71,
            longitude: -79.4,
          },
        ],
      },
    }),
  );
  await p.route("https://api.open-meteo.com/**", (r) =>
    r.fulfill({ json: { current: { temperature_2m: 20, weather_code: 3 } } }),
  );
  await p.goto("./");
  await p.locator(".weather").click();
  await p.locator("input[name=temp]").fill("10");
  await p.getByText("Save conditions").click();
  await p.locator(".weather").click();
  await p.locator("input[name=city]").fill("Toronto");
  await p.getByRole("button", { name: "Search", exact: true }).click();
  await p.getByText("Toronto, Canada").click();
  await expect(p.locator(".weather")).toContainText("20°C");
  await expect(p.locator(".weather")).toContainText("Overcast");
  await p.getByRole("button", { name: "Settings", exact: true }).click();
  await p.locator("[name=unit]").selectOption("F");
  await p.getByText("Save preferences").click();
  await expect(p.locator(".weather")).toContainText("68°F");
  await p.route("https://api.open-meteo.com/**", (r) => r.abort());
  await p.reload();
  await expect(p.locator(".weather")).toContainText("50°F");
  await p.locator(".weather").click();
  await p.getByText("Clear saved location").click();
  await expect(p.locator("dialog")).toContainText("Using manual context.");
});
