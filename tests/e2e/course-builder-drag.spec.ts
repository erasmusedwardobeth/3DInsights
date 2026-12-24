import { expect, test } from "@playwright/test";

test("palette items can be dragged into the course canvas", async ({ page }) => {
  const courseId = `dnd-${Date.now()}`;
  const pageErrors: string[] = [];

  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`/dashboard/courses/${courseId}`);
  await expect(page.getByRole("heading", { name: "Build your course" })).toBeVisible();
  await expect(page.getByText("Restoring saved draft...")).not.toBeVisible();

  const dragHandle = page.getByLabel("Drag Text");
  const canvas = page.locator('[data-rfd-droppable-id="content-area"]');
  await expect(dragHandle).toBeVisible();
  await expect(canvas).toBeVisible();

  const source = await dragHandle.boundingBox();
  const destination = await canvas.boundingBox();
  expect(source).not.toBeNull();
  expect(destination).not.toBeNull();

  await page.mouse.move(source!.x + source!.width / 2, source!.y + source!.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(150);
  await page.mouse.move(
    destination!.x + destination!.width / 2,
    destination!.y + destination!.height / 2,
    { steps: 16 },
  );
  await page.waitForTimeout(150);
  await page.mouse.up();

  await expect(page.locator('[data-block-type="Text"]')).toHaveCount(1);
  await expect(page.locator("[data-block-order]")).toHaveAttribute("data-block-order", "Text");
  await expect(page.getByText("Saving draft...")).toBeVisible();
  await expect(page.getByText("Saved on this device")).toBeVisible({ timeout: 10_000 });
  expect(pageErrors).toEqual([]);
});
