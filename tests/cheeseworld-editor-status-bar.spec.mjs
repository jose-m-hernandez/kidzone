import { expect, test } from "@playwright/test";

// DEV-20261203-79: in edit view the status bar sits right under the canvas, and pins to the bottom of the
// screen only when the canvas runs past the fold.

const URL = "/projects/cheeseworld/";

async function openEditor(page) {
  await page.goto(URL);
  await page.waitForFunction(() => window.__cheeseworldTest && window.__cheeseworldTest.validateLevel);
  await page.getByRole("button", { name: "Make a level" }).click();
}

// Click a canvas coordinate (0..800 by 0..500) with a real mouse click.
async function tapCanvas(page, cx, cy) {
  const info = await page.evaluate(() => {
    const canvas = document.getElementById("gameCanvas");
    const rect = canvas.getBoundingClientRect();
    return { left: rect.left + canvas.clientLeft, top: rect.top + canvas.clientTop, scale: canvas.clientWidth / canvas.width };
  });
  await page.mouse.click(info.left + cx * info.scale, info.top + cy * info.scale);
}

const boxes = (page) =>
  page.evaluate(() => {
    const canvas = document.getElementById("gameCanvas").getBoundingClientRect();
    const bar = document.getElementById("editorStatus").getBoundingClientRect();
    return { canvasBottom: canvas.bottom, top: bar.top, bottom: bar.bottom, height: bar.height, innerHeight };
  });

// The "Keep the start clear." message, with the page at the top.
async function startClearMessage(page) {
  await openEditor(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('[data-tool="plain"]').click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await tapCanvas(page, 110, 400);
  await expect(page.locator("#editorStatus")).toContainText("Keep the start clear.");
}

for (const height of [720, 800, 1000]) {
  test(`the message sits within 16 px under the canvas at 1280x${height}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height });
    await startClearMessage(page);
    const b = await boxes(page);
    expect(b.top - b.canvasBottom).toBeLessThanOrEqual(16);
    expect(b.top - b.canvasBottom).toBeGreaterThanOrEqual(0);
    // The canvas has not moved.
    expect(b.canvasBottom).toBeCloseTo(614.5, 1);
  });
}

for (const height of [800, 720]) {
  test(`Save with Done in view shows its message fully on screen at 1280x${height}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height });
    await openEditor(page);
    await page.locator('[data-tool="cheese"]').click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await tapCanvas(page, 200, 440);
    await expect(page.locator("#editorStatus")).toContainText("Cheese 1/30");
    await page.locator("#editorDone").evaluate((el) => el.scrollIntoView({ block: "end" }));
    const done = await page.locator("#editorDone").evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= innerHeight;
    });
    expect(done).toBe(true);
    await page.locator("#editorSave").click();
    await expect(page.locator("#editorStatus")).toContainText(/^Saved as /);
    const b = await boxes(page);
    expect(b.top).toBeGreaterThanOrEqual(0);
    expect(b.bottom).toBeLessThanOrEqual(b.innerHeight);
    expect(b.height).toBeGreaterThan(0);
  });
}

test("on a 1280x600 screen the bar is pinned to the bottom and fully visible", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await startClearMessage(page);
  const b = await boxes(page);
  expect(Math.abs(b.bottom - b.innerHeight)).toBeLessThanOrEqual(1);
  expect(b.top).toBeGreaterThanOrEqual(0);
  expect(b.height).toBeGreaterThan(0);
});

// DEV-20261203-79 fix round: #ui (Cheese on the left, Level on the right) must span the canvas width in edit view.
// In edit view the flex column shrank #ui to its content, so both labels were squeezed into the centre.
async function uiSpan(page) {
  return page.evaluate(() => {
    const canvas = document.getElementById("gameCanvas").getBoundingClientRect();
    const ui = document.getElementById("ui");
    const kids = [...ui.children].filter((c) => getComputedStyle(c).display !== "none");
    const first = kids[0].getBoundingClientRect();
    const last = kids[kids.length - 1].getBoundingClientRect();
    const u = ui.getBoundingClientRect();
    return {
      uiLeft: u.left,
      uiRight: u.right,
      canvasLeft: canvas.left,
      canvasRight: canvas.right,
      canvasCentre: (canvas.left + canvas.right) / 2,
      firstLeft: first.left,
      lastLeft: last.left,
    };
  });
}

test("in edit view #ui spans the canvas width with Cheese left and Level right at 1280x800", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openEditor(page);
  const s = await uiSpan(page);
  expect(Math.abs(s.uiLeft - s.canvasLeft)).toBeLessThanOrEqual(1);
  expect(Math.abs(s.uiRight - s.canvasRight)).toBeLessThanOrEqual(1);
  expect(s.firstLeft).toBeLessThan(s.canvasCentre);
  expect(s.lastLeft).toBeGreaterThan(s.canvasCentre);
});

test("in play view #ui spans the canvas width with Cheese left and Level right at 1280x800", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(URL);
  await page.waitForFunction(() => window.__cheeseworldTest && window.__cheeseworldTest.validateLevel);
  const s = await uiSpan(page);
  expect(Math.abs(s.uiLeft - s.canvasLeft)).toBeLessThanOrEqual(1);
  expect(Math.abs(s.uiRight - s.canvasRight)).toBeLessThanOrEqual(1);
  expect(s.firstLeft).toBeLessThan(s.canvasCentre);
  expect(s.lastLeft).toBeGreaterThan(s.canvasCentre);
});
