import { expect, type Page, test } from "@playwright/test";
import { READY_ATTRIBUTE } from "../../src/constants/scene";
import { INTERACTION_TEST_TIMEOUT_MS, PAUSED_SCENE_PATH, SETTLE_MS } from "../constants/scene";
import {
  CLOSE_UP_WHEEL_DELTA,
  CLOSE_UP_WHEEL_STEPS,
  FRONTAL_DRAG_DEG,
  LATERAL_DRAG_DEG,
} from "../constants/skeleton";
import { captureEvidence } from "../helpers/evidence";

test.describe.configure({ timeout: INTERACTION_TEST_TIMEOUT_MS });

const canvasSelector = `canvas[${READY_ATTRIBUTE}="true"]`;

const FULL_TURN_DEG = 360;

async function openScene(page: Page) {
  await page.goto(PAUSED_SCENE_PATH);
  await expect(page.locator(canvasSelector)).toBeVisible();
  await page.waitForTimeout(SETTLE_MS);
}

async function orbit(page: Page, degrees: number) {
  const box = await page.locator(canvasSelector).boundingBox();
  if (!box) {
    throw new Error("canvas without box");
  }
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const distance = (degrees / FULL_TURN_DEG) * box.height;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - distance, y, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(SETTLE_MS * 2);
}

test("[E-02.1][evidencia] el esqueleto aparece de pie en la escena, en vista 3/4", async ({
  page,
}, testInfo) => {
  await openScene(page);
  await captureEvidence(page, testInfo, "E-02.1-esqueleto-tres-cuartos", false);
});

test("[E-02.3][evidencia] vista lateral y frontal con los dos lados del cuerpo", async ({
  page,
}, testInfo) => {
  await openScene(page);
  await orbit(page, LATERAL_DRAG_DEG);
  await captureEvidence(page, testInfo, "E-02.3-vista-lateral", false);
  await orbit(page, FRONTAL_DRAG_DEG);
  await captureEvidence(page, testInfo, "E-02.3-vista-frontal", false);
});

test("[E-02.5][evidencia] de cerca se ven las formas de fémur, rodilla, tibia y peroné, pie y mano", async ({
  page,
}, testInfo) => {
  await openScene(page);
  const box = await page.locator(canvasSelector).boundingBox();
  if (!box) {
    throw new Error("canvas without box");
  }
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  for (let step = 0; step < CLOSE_UP_WHEEL_STEPS; step += 1) {
    await page.mouse.wheel(0, CLOSE_UP_WHEEL_DELTA);
  }
  await page.waitForTimeout(SETTLE_MS * 2);
  await captureEvidence(page, testInfo, "E-02.5-huesos-de-cerca", false);
  await orbit(page, LATERAL_DRAG_DEG);
  await captureEvidence(page, testInfo, "E-02.5-huesos-de-cerca-lateral", false);
});
