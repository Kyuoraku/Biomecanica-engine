import { expect, test } from "@playwright/test";
import { INTERACTION_TEST_TIMEOUT_MS } from "../constants/scene";
import {
  AIDS_PATH_CENTER_ONLY,
  AIDS_PATH_DEFAULT,
  AIDS_PATH_NONE,
  PLATES_OPAQUE_PATH,
  PLATES_TRANSLUCENT_PATH,
} from "../constants/visualAids";
import { captureEvidence } from "../helpers/evidence";
import { openScene, READY_CANVAS } from "../helpers/sceneControls";

test.describe.configure({ timeout: INTERACTION_TEST_TIMEOUT_MS });

test("[E-06.1][evidencia] las ayudas encendidas, apagadas y solo el centro de masa", async ({
  page,
}, testInfo) => {
  await openScene(page, AIDS_PATH_DEFAULT);
  const withAids = await page.locator(READY_CANVAS).screenshot();
  await captureEvidence(page, testInfo, "E-06.1-ayudas-encendidas", false);
  await openScene(page, AIDS_PATH_NONE);
  const withoutAids = await page.locator(READY_CANVAS).screenshot();
  expect(withoutAids.equals(withAids)).toBe(false);
  await captureEvidence(page, testInfo, "E-06.1-ayudas-apagadas", false);
  await openScene(page, AIDS_PATH_CENTER_ONLY);
  await captureEvidence(page, testInfo, "E-06.1-solo-centro-de-masa", false);
});

test("[E-06.2][evidencia] el centro de masa queda sobre la vertical del mediopié", async ({
  page,
}, testInfo) => {
  await openScene(page, AIDS_PATH_DEFAULT);
  await captureEvidence(page, testInfo, "E-06.2-centro-de-masa", false);
});

test("[E-06.3][evidencia] discos translúcidos por defecto y opacos al pedirlo", async ({
  page,
}, testInfo) => {
  await openScene(page, PLATES_TRANSLUCENT_PATH);
  const translucent = await page.locator(READY_CANVAS).screenshot();
  await captureEvidence(page, testInfo, "E-06.3-discos-translucidos", false);
  await openScene(page, PLATES_OPAQUE_PATH);
  const opaque = await page.locator(READY_CANVAS).screenshot();
  expect(opaque.equals(translucent)).toBe(false);
  await captureEvidence(page, testInfo, "E-06.3-discos-opacos", false);
});
