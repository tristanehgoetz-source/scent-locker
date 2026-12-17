import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
test("WCAG A and AA rule scan on primary views", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("./");
  const issues: string[] = [];
  for (const k of [
    "Home",
    "Locker",
    "Discover",
    "Journal",
    "Lab",
    "Settings",
  ]) {
    if (k === "Settings")
      await page.getByRole("button", { name: k, exact: true }).click();
    else await page.locator("nav").getByText(k, { exact: true }).click();
    await page.waitForTimeout(480);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    for (const v of results.violations)
      issues.push(
        k +
          " " +
          v.id +
          " " +
          v.nodes[0].target +
          " " +
          v.nodes[0].failureSummary,
      );
  }
  expect(issues).toEqual([]);
});
