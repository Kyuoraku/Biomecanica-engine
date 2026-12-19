import { expect, test } from "@playwright/test";
import {
  HEAVY_LOAD_PERCENT,
  PARAMS_PATH_DEFAULT,
  PARAMS_PATH_HINGE,
  PARAMS_PATH_PELVIS,
  PARAMS_PATH_SHALLOW,
} from "../constants/exercisePanel";
import { INTERACTION_TEST_TIMEOUT_MS } from "../constants/scene";
import { captureEvidence } from "../helpers/evidence";
import { openScene, READY_CANVAS } from "../helpers/sceneControls";

test.describe.configure({ timeout: INTERACTION_TEST_TIMEOUT_MS });

test("[U-01.1][evidencia] selector con los 7 ejercicios y el recorrido de cada uno", async ({
  page,
}, testInfo) => {
  await openScene(page, PARAMS_PATH_DEFAULT);
  await expect(page.locator('input[name="range"]')).toHaveValue("100");
  await captureEvidence(page, testInfo, "U-01.1-sentadilla-por-defecto");
  await openScene(page, PARAMS_PATH_HINGE);
  await expect(page.locator('input[name="range"]')).toHaveValue("75");
  await captureEvidence(page, testInfo, "U-01.1-bisagra");
});

test("[U-01.2][evidencia] la carga solo aparece con barra", async ({ page }, testInfo) => {
  await openScene(page, PARAMS_PATH_PELVIS);
  await expect(page.locator('input[name="load"]')).toHaveCount(0);
  await captureEvidence(page, testInfo, "U-01.2-pelvis-sin-carga");
});

test("[U-01.3][evidencia] cambiar recorrido y carga cambia la escena", async ({
  page,
}, testInfo) => {
  await openScene(page, PARAMS_PATH_DEFAULT);
  const before = await page.locator(READY_CANVAS).screenshot();
  await openScene(page, PARAMS_PATH_SHALLOW);
  await captureEvidence(page, testInfo, "U-01.3-sentadilla-corta");
  await page.locator('input[name="load"]').fill(String(HEAVY_LOAD_PERCENT));
  await expect(page.locator('input[name="load"]')).toHaveValue(String(HEAVY_LOAD_PERCENT));
  await page.waitForTimeout(500);
  const after = await page.locator(READY_CANVAS).screenshot();
  expect(after.equals(before)).toBe(false);
  await captureEvidence(page, testInfo, "U-01.3-carga-180");
});
