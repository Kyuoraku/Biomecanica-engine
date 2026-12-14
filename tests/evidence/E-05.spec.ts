import { expect, type Page, test } from "@playwright/test";
import { CAMERA_VIEW_IDS, VIEW_ATTRIBUTE } from "../../src/constants/cameraViews";
import {
  DEFAULT_VIEW_PATHS,
  FREE_ROTATION_DRAG_DEG,
  PAUSED_VIEW_BUTTONS_PATH,
  VIEW_BUTTON_ATTRIBUTE,
} from "../constants/cameraViews";
import { INTERACTION_TEST_TIMEOUT_MS, SETTLE_MS } from "../constants/scene";
import { captureEvidence } from "../helpers/evidence";
import { openScene, orbit, READY_CANVAS } from "../helpers/sceneControls";

test.describe.configure({ timeout: INTERACTION_TEST_TIMEOUT_MS });

async function showView(page: Page, view: string) {
  await page.locator(`[${VIEW_BUTTON_ATTRIBUTE}="${view}"]`).click();
  await expect(page.locator(`${READY_CANVAS}[${VIEW_ATTRIBUTE}="${view}"]`)).toBeVisible();
  await page.waitForTimeout(SETTLE_MS);
}

test("[E-05.1][evidencia] cada botón lleva la cámara a su vista", async ({ page }, testInfo) => {
  await openScene(page, PAUSED_VIEW_BUTTONS_PATH);
  for (const view of CAMERA_VIEW_IDS) {
    await showView(page, view);
    await expect(page.locator(`[${VIEW_BUTTON_ATTRIBUTE}="${view}"]`)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await captureEvidence(page, testInfo, `E-05.1-vista-${view}`, false);
  }
});

test("[E-05.2][evidencia] cada ejercicio abre con su vista por defecto", async ({
  page,
}, testInfo) => {
  for (const [exercise, path] of Object.entries(DEFAULT_VIEW_PATHS)) {
    await openScene(page, path);
    await captureEvidence(page, testInfo, `E-05.2-vista-por-defecto-${exercise}`, false);
  }
});

test("[E-05.3][evidencia] después de la vista lateral se sigue rotando libremente", async ({
  page,
}, testInfo) => {
  await openScene(page, PAUSED_VIEW_BUTTONS_PATH);
  await showView(page, "frontal");
  await showView(page, "lateral");
  const before = await page.locator(READY_CANVAS).screenshot();
  await orbit(page, FREE_ROTATION_DRAG_DEG);
  const after = await page.locator(READY_CANVAS).screenshot();
  expect(after.equals(before)).toBe(false);
  await captureEvidence(page, testInfo, "E-05.3-rotacion-libre-despues-de-lateral", false);
});
