import { expect, test } from "@playwright/test";

test("model inspection controls and local spatial workspace are usable", async ({ page }) => {
  await page.goto("/models");

  const toolbar = page.getByRole("toolbar", { name: "3D inspection controls" });
  await expect(toolbar).toBeVisible();
  await expect(page.getByRole("button", { name: "Frame model" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reset camera" })).toBeVisible();

  const canvas = page.locator(".spatial-canvas canvas");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("tabindex", "0");
  await canvas.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(canvas).toBeFocused();

  const gridButton = page.getByRole("button", { name: "Toggle reference grid" });
  await gridButton.click();
  await expect(gridButton).toHaveAttribute("aria-pressed", "true");

  const hierarchyButton = page.getByRole("button", { name: "Toggle hierarchy" });
  await hierarchyButton.click();
  await expect(hierarchyButton).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("complementary", { name: "Model hierarchy" })).toHaveCount(0);

  const saveButton = page.getByRole("button", { name: "Save model" });
  await saveButton.click();
  await expect(page.getByRole("button", { name: "Saved" })).toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Your spatial workspace" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Saved models" })).toContainText("1");
  await expect(page.getByRole("heading", { name: "DNA Protein" })).toBeVisible();
});
