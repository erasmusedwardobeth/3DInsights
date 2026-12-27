import { expect, test } from "@playwright/test";

test("landing page demonstrates spatial exploration and responsive navigation", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Understand the world in three dimensions/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore 3D models" })).toHaveAttribute("href", "/models");
  await expect(page.getByRole("link", { name: "Browse courses" })).toHaveAttribute("href", "/courses");
  await expect(page.getByRole("heading", { name: "From first look to deeper understanding." })).toBeVisible();

  const viewer = page.locator(".landing-hero-viewer .three-d-model-viewer");
  await expect(viewer).toHaveAttribute("data-load-state", "loaded", { timeout: 30_000 });

  const anatomyButton = page.getByRole("button", { name: "Human anatomy" });
  await anatomyButton.click();
  await expect(anatomyButton).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "Human anatomy" })).toBeVisible();
  await expect(viewer).toHaveAttribute("data-load-state", "loaded", { timeout: 30_000 });

  await page.setViewportSize({ width: 390, height: 844 });
  const menuButton = page.locator('button[aria-controls="mobile-navigation"]');
  await expect(menuButton).toBeVisible();
  await menuButton.click();
  await expect(menuButton).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#mobile-navigation").getByRole("link", { name: "Workspace" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeVisible();

  expect(pageErrors).toEqual([]);
});
