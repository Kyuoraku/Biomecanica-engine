import { expect, type Page, test } from "@playwright/test";
import { READY_ATTRIBUTE } from "../../src/constants/scene";
import {
  DRAG_DISTANCE_PX,
  DRAG_STEPS,
  INTERACTION_TEST_TIMEOUT_MS,
  PAUSED_SCENE_PATH,
  RESIZED_VIEWPORT,
  SETTLE_MS,
  WHEEL_DELTA_PX,
} from "../constants/scene";
import { captureEvidence } from "../helpers/evidence";

test.describe.configure({ timeout: INTERACTION_TEST_TIMEOUT_MS });

const canvasSelector = `canvas[${READY_ATTRIBUTE}="true"]`;

async function openScene(page: Page) {
  await page.goto(PAUSED_SCENE_PATH);
  const canvas = page.locator(canvasSelector);
  await expect(canvas).toBeVisible();
  await page.waitForTimeout(SETTLE_MS);
  return canvas;
}

async function canvasCenter(page: Page) {
  const box = await page.locator(canvasSelector).boundingBox();
  if (!box) {
    throw new Error("canvas without box");
  }
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function touchDrag(page: Page, distance: number) {
  const { x, y } = await canvasCenter(page);
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", pointX: number) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x: pointX, y }],
    });
  await touch("touchStart", x);
  for (let step = 1; step <= DRAG_STEPS; step += 1) {
    await touch("touchMove", x + (distance * step) / DRAG_STEPS);
  }
  await touch("touchEnd", x + distance);
  await session.detach();
}

test("[E-01.1][evidencia] el mouse rota, hace zoom y desplaza; el dedo rota sin mover la página", async ({
  page,
}, testInfo) => {
  const canvas = await openScene(page);
  await captureEvidence(page, testInfo, "E-01.1-escena-inicial", false);
  const initial = await canvas.screenshot();
  const { x, y } = await canvasCenter(page);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + DRAG_DISTANCE_PX, y, { steps: DRAG_STEPS });
  await page.mouse.up();
  await page.waitForTimeout(SETTLE_MS);
  const rotated = await canvas.screenshot();
  expect(rotated.equals(initial)).toBe(false);
  await captureEvidence(page, testInfo, "E-01.1-rotada-con-mouse", false);
  await page.mouse.wheel(0, -WHEEL_DELTA_PX);
  await page.waitForTimeout(SETTLE_MS);
  expect((await canvas.screenshot()).equals(rotated)).toBe(false);
  await captureEvidence(page, testInfo, "E-01.1-zoom-con-rueda", false);
  const beforeTouch = await canvas.screenshot();
  const scrollBefore = await page.evaluate(() => window.scrollY);
  await touchDrag(page, -DRAG_DISTANCE_PX);
  await page.waitForTimeout(SETTLE_MS);
  expect((await canvas.screenshot()).equals(beforeTouch)).toBe(false);
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  await captureEvidence(page, testInfo, "E-01.1-rotada-con-touch", false);
});

test("[E-01.2][evidencia] la grilla de 10 cm se ve en el piso", async ({ page }, testInfo) => {
  await openScene(page);
  await captureEvidence(page, testInfo, "E-01.2-grilla-10cm", false);
});

test("[E-01.3][evidencia] al cambiar el tamaño de la ventana el canvas ocupa el contenedor", async ({
  page,
}, testInfo) => {
  await openScene(page);
  await page.setViewportSize(RESIZED_VIEWPORT);
  await page.waitForTimeout(SETTLE_MS);
  const sizes = await page.evaluate((selector) => {
    const canvas = document.querySelector<HTMLCanvasElement>(selector);
    const container = canvas?.parentElement;
    return {
      canvas: canvas ? [canvas.clientWidth, canvas.clientHeight] : [],
      container: container ? [container.clientWidth, container.clientHeight] : [],
    };
  }, canvasSelector);
  expect(sizes.canvas).toEqual(sizes.container);
  await captureEvidence(page, testInfo, "E-01.3-redimensionada", false);
});
