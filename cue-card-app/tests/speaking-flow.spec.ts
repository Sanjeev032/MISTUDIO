import { test, expect } from "@playwright/test";

test.describe("Speaking Practice Flow", () => {
  test("can select duration and start", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("h1")).toHaveText("How long will you speak?");

    await page.getByRole("radio", { name: "3 min" }).check();
    await page.locator("button:has-text('Turn on camera')").click();

    // Consent screen should appear
    await expect(page.locator("text=Setup check")).toBeVisible();
  });

  test("can change topic during setup", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("radio", { name: "1 min" }).check();
    await page.getByRole("button", { name: /turn on camera/i }).click();

    // Should show setup screen
    await page.getByRole("button", { name: "Show my topic" }).click();

    // Topic card should appear
    await page.getByRole("button", { name: "Change topic" }).click();

    // Back to setup
    await page.getByRole("button", { name: /show my topic/i }).toBeVisible();
  });
});