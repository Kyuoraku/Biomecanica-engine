import { expect, type Page } from "@playwright/test";
import { READY_ATTRIBUTE } from "../../src/constants/scene";
import { SETTLE_MS } from "../constants/scene";

const FULL_TURN_DEG = 360;

const DRAG_STEPS = 10;

export const READY_CANVAS = `canvas[${READY_ATTRIBUTE}="true"]`;

export async function openScene(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(page.locator(READY_CANVAS)).toBeVisible();
  await page.waitForTimeout(SETTLE_MS);
}

async function canvasCenter(page: Page) {
  const box = await page.locator(READY_CANVAS).boundingBox();
  if (!box) {
    throw new Error("canvas without box");
  }
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, height: box.height };
}

export async function orbit(page: Page, degrees: number): Promise<void> {
  const { x, y, height } = await canvasCenter(page);
  const distance = (degrees / FULL_TURN_DEG) * height;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - distance, y, { steps: DRAG_STEPS });
  await page.mouse.up();
  await page.waitForTimeout(SETTLE_MS * 2);
}

export async function zoom(page: Page, steps: number, delta: number): Promise<void> {
  const { x, y } = await canvasCenter(page);
  await page.mouse.move(x, y);
  for (let step = 0; step < steps; step += 1) {
    await page.mouse.wheel(0, delta);
  }
  await page.waitForTimeout(SETTLE_MS * 2);
}
