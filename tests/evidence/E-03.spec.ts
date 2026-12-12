import { type Page, test } from "@playwright/test";
import {
  ANTEVERSION_PATH,
  AXIAL_WHEEL_DELTA,
  AXIAL_WHEEL_STEPS,
  DEPRESSION_PATH,
  ELEVATION_PATH,
  LATERAL_DRAG_DEG,
  POSTERIOR_DRAG_DEG,
  PROTRACTION_PATH,
  RETRACTION_PATH,
  RETROVERSION_PATH,
  SQUAT_RETROVERSION_PATH,
} from "../constants/axialSkeleton";
import { INTERACTION_TEST_TIMEOUT_MS } from "../constants/scene";
import { captureEvidence } from "../helpers/evidence";
import { openScene, orbit, zoom } from "../helpers/sceneControls";

test.describe.configure({ timeout: INTERACTION_TEST_TIMEOUT_MS });

async function lateralCloseUp(page: Page, path: string) {
  await openScene(page, path);
  await orbit(page, LATERAL_DRAG_DEG);
  await zoom(page, AXIAL_WHEEL_STEPS, AXIAL_WHEEL_DELTA);
}

async function posteriorCloseUp(page: Page, path: string) {
  await openScene(page, path);
  await orbit(page, LATERAL_DRAG_DEG + POSTERIOR_DRAG_DEG);
  await zoom(page, AXIAL_WHEEL_STEPS, AXIAL_WHEEL_DELTA);
}

test("[E-03.1][evidencia] la pelvis en anteversión y en retroversión, con EIAS y EIPS del color del modelo", async ({
  page,
}, testInfo) => {
  await openScene(page, ANTEVERSION_PATH);
  await captureEvidence(page, testInfo, "E-03.1-pelvis-tres-cuartos", false);
  await lateralCloseUp(page, ANTEVERSION_PATH);
  await captureEvidence(page, testInfo, "E-03.1-anteversion-lateral", false);
  await lateralCloseUp(page, RETROVERSION_PATH);
  await captureEvidence(page, testInfo, "E-03.1-retroversion-lateral", false);
});

test("[E-03.2][evidencia] la lumbar se aplana con la retroversión al fondo de la sentadilla", async ({
  page,
}, testInfo) => {
  await lateralCloseUp(page, SQUAT_RETROVERSION_PATH);
  await captureEvidence(page, testInfo, "E-03.2-lumbar-sentadilla-fondo", false);
});

test("[E-03.3][evidencia] las escápulas en protracción, retracción, depresión y elevación, vistas de atrás", async ({
  page,
}, testInfo) => {
  for (const [name, path] of [
    ["E-03.3-protraccion", PROTRACTION_PATH],
    ["E-03.3-retraccion", RETRACTION_PATH],
    ["E-03.3-depresion", DEPRESSION_PATH],
    ["E-03.3-elevacion", ELEVATION_PATH],
  ] as const) {
    await posteriorCloseUp(page, path);
    await captureEvidence(page, testInfo, name, false);
  }
});
