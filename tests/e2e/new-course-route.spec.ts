import { expect, test } from "@playwright/test";

test("legacy new-course route returns successfully and renders the builder", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const response = await page.goto("/dashboard/courses/new-course");
  expect(response?.status()).toBe(200);

  await expect(page.getByRole("heading", { name: "Build your course" })).toBeVisible();
  await expect(page.getByText("Restoring saved draft...")).not.toBeVisible();
  expect(pageErrors).toEqual([]);
});
