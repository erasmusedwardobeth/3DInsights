import { expect, test } from "@playwright/test";

test("course builder edits, persists, restores and previews a draft", async ({ page }) => {
  const courseId = `e2e-${Date.now()}`;
  const pageErrors: string[] = [];

  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`/dashboard/courses/${courseId}`);
  await expect(page.getByRole("heading", { name: "Build your course" })).toBeVisible();
  await expect(page.getByText("Restoring saved draft...")).not.toBeVisible();

  await page.getByLabel("Course title").fill("Playwright QA Course");
  await page.getByRole("button", { name: "Add Text block" }).click();
  await page.getByLabel("Block title").fill("Introduction");

  const editor = page.locator('[contenteditable="true"][aria-label="Course text content"]');
  await expect(editor).toBeVisible();
  await editor.fill("Course content survives a reload.");
  await editor.press("Control+A");
  await page.getByRole("button", { name: "Bold" }).click();
  await expect(editor.locator("strong")).toHaveText("Course content survives a reload.");

  await expect(page.getByText("Saving draft...")).toBeVisible();
  await expect(page.getByText("Saved on this device")).toBeVisible({ timeout: 10_000 });

  await page.getByRole("button", { name: "Add Image" }).click();
  const blocks = page.locator("article");
  await expect(blocks).toHaveCount(2);
  const imageBlock = page.locator('[data-block-type="Image"]');
  await expect(imageBlock).toHaveCount(1);
  const canvas = page.locator("[data-block-order]");
  const initialOrder = (await canvas.getAttribute("data-block-order"))?.split(",") ?? [];
  expect(initialOrder).toHaveLength(2);
  const secondType = initialOrder[1];
  const secondBlock = page.locator(`[data-block-type="${secondType}"]`);
  const moveSecondUp = secondBlock.getByRole("button", { name: `Move ${secondType} up` });
  await expect(moveSecondUp).toBeEnabled();
  await moveSecondUp.click();
  await expect(canvas).toHaveAttribute("data-block-order", `${initialOrder[1]},${initialOrder[0]}`);
  await expect(blocks.first()).toHaveAttribute("data-block-type", initialOrder[1]);
  await expect(page.getByText("Saving draft...")).toBeVisible();
  await expect(page.getByText("Saved on this device")).toBeVisible();

  await page.reload();

  await expect(page.getByLabel("Course title")).toHaveValue("Playwright QA Course");
  const restoredEditor = page.locator('[contenteditable="true"][aria-label="Course text content"]');
  await expect(restoredEditor).toContainText("Course content survives a reload.");
  await expect(restoredEditor.locator("strong")).toHaveText("Course content survives a reload.");
  await expect(page.locator("[data-block-order]")).toHaveAttribute("data-block-order", `${initialOrder[1]},${initialOrder[0]}`);

  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("heading", { name: "Playwright QA Course" })).toBeVisible();
  await expect(page.getByText("Course content survives a reload.")).toBeVisible();

  expect(pageErrors).toEqual([]);
});
