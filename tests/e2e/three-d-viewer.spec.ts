import { expect, test } from "@playwright/test";

test("3D viewer loads a local glTF model and remains usable after camera input and resize", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/courses/1/outline");
  await expect(page.getByRole("heading", { name: "Advanced 3D Modeling" })).toBeVisible();

  const viewer = page.locator(".three-d-model-viewer");
  await expect(viewer).toHaveAttribute("data-load-state", "loaded", { timeout: 30_000 });

  const canvas = viewer.locator("canvas");
  await expect(canvas).toBeVisible();

  const bounds = await canvas.boundingBox();
  expect(bounds).not.toBeNull();

  await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    bounds!.x + bounds!.width / 2 + 70,
    bounds!.y + bounds!.height / 2 + 35,
    { steps: 10 },
  );
  await page.mouse.up();
  await page.mouse.wheel(0, -250);

  await page.setViewportSize({ width: 900, height: 700 });
  await expect(canvas).toBeVisible();

  const dimensions = await canvas.evaluate((element) => {
    const canvasElement = element as HTMLCanvasElement;
    return {
      width: canvasElement.width,
      height: canvasElement.height,
    };
  });
  expect(dimensions.width).toBeGreaterThan(0);
  expect(dimensions.height).toBeGreaterThan(0);
  await expect(viewer.locator('[role="alert"]')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});
