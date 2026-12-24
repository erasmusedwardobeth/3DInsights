import { expect, test } from "@playwright/test";

test("course builder edits, persists, restores and previews a draft", async ({ page }) => {
  const courseId = `e2e-${Date.now()}`;
  const pageErrors: string[] = [];

  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`/dashboard/courses/${courseId}`);
  await expect(page.getByRole("heading", { name: "Build your course" })).toBeVisible();

  await page.getByLabel("Course title").fill("Playwright QA Course");
  await page.getByRole("button", { name: "Add Text block" }).click();
  await page.getByLabel("Block title").fill("Introduction");

  const editor = page.locator('[contenteditable="true"][aria-label="Course text content"]');
  await expect(editor).toBeVisible();
  await editor.fill("Course content survives a reload.");

  await expect(page.getByText("Saved on this device")).toBeVisible({ timeout: 10_000 });

  await page.getByRole("button", { name: "Add Image" }).click();
  const blocks = page.locator("article");
  await expect(blocks).toHaveCount(2);
  const imageBlock = page.locator('[data-block-type="Image"]');
  await expect(imageBlock).toHaveCount(1);
  await expect(blocks.nth(0)).toHaveAttribute("data-block-type", "Text");
  await expect(blocks.nth(1)).toHaveAttribute("data-block-type", "Image");
  const canvas = page.locator("[data-block-order]");
  await expect(canvas).toHaveAttribute("data-block-order", "Text,Image");
  const moveImageUp = imageBlock.getByRole("button", { name: "Move Image up" });
  await expect(moveImageUp).toBeEnabled();
  await moveImageUp.click();
  await expect(blocks.first()).toHaveAttribute("data-block-type", "Image");
  await expect(canvas).toHaveAttribute("data-block-order", "Image,Text");

  await page.reload();

  await expect(page.getByLabel("Course title")).toHaveValue("Playwright QA Course");
  await expect(page.locator('[contenteditable="true"][aria-label="Course text content"]')).toContainText(
    "Course content survives a reload.",
  );
  await expect(page.locator("article").first()).toHaveAttribute("data-block-type", "Image");

  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("heading", { name: "Playwright QA Course" })).toBeVisible();
  await expect(page.getByText("Course content survives a reload.")).toBeVisible();

  expect(pageErrors).toEqual([]);
});
