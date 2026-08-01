import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("streams a cited answer and gates high-risk actions", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /Draft cited answer/i }).click();
  await expect(page.getByText(/finance review before a duplicate charge/i)).toBeVisible();
  await expect(page.getByText("Duplicate charge triage")).toBeVisible();
  await expect(page.getByText("Open refund review")).toBeVisible();

  await page.getByRole("button", { name: "Review gate" }).click();
  await expect(page.getByRole("dialog")).toContainText("Human authority required");
  await page.getByRole("button", { name: "Confirm simulation" }).click();
  await expect(page.getByRole("button", { name: "Approved · simulated" })).toBeDisabled();
});

test("recovers from a contained transport fault", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Fault drill" }).click();
  await page.getByRole("button", { name: /Draft cited answer/i }).click();

  await expect(page.locator(".error-state")).toContainText("The draft line went quiet");
  await page.getByRole("button", { name: /Retry on healthy route/i }).click();
  await expect(page.getByText(/finance review before a duplicate charge/i)).toBeVisible();
});

test("shows synthetic reliability evidence without critical accessibility violations", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Reliability" }).click();
  await expect(page.getByRole("heading", { name: "Proof, not vibes." })).toBeVisible();
  await expect(page.getByText(/synthetic demo measurements/i)).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
