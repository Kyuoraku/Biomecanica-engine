import { test } from "@playwright/test";
import { INTERACTION_TEST_TIMEOUT_MS, PAUSED_SCENE_PATH } from "../constants/scene";
import {
  CLOSE_UP_WHEEL_DELTA,
  CLOSE_UP_WHEEL_STEPS,
  FRONTAL_DRAG_DEG,
  LATERAL_DRAG_DEG,
} from "../constants/skeleton";
import { captureEvidence } from "../helpers/evidence";
import { openScene, orbit, zoom } from "../helpers/sceneControls";

test.describe.configure({ timeout: INTERACTION_TEST_TIMEOUT_MS });

test("[E-02.1][evidencia] el esqueleto aparece de pie en la escena, en vista 3/4", async ({
  page,
}, testInfo) => {
  await openScene(page, PAUSED_SCENE_PATH);
  await captureEvidence(page, testInfo, "E-02.1-esqueleto-tres-cuartos", false);
});

test("[E-02.3][evidencia] vista lateral y frontal con los dos lados del cuerpo", async ({
  page,
}, testInfo) => {
  await openScene(page, PAUSED_SCENE_PATH);
  await orbit(page, LATERAL_DRAG_DEG);
  await captureEvidence(page, testInfo, "E-02.3-vista-lateral", false);
  await orbit(page, FRONTAL_DRAG_DEG);
  await captureEvidence(page, testInfo, "E-02.3-vista-frontal", false);
});

test("[E-02.5][evidencia] de cerca se ven las formas de fémur, rodilla, tibia y peroné, pie y mano", async ({
  page,
}, testInfo) => {
  await openScene(page, PAUSED_SCENE_PATH);
  await zoom(page, CLOSE_UP_WHEEL_STEPS, CLOSE_UP_WHEEL_DELTA);
  await captureEvidence(page, testInfo, "E-02.5-huesos-de-cerca", false);
  await orbit(page, LATERAL_DRAG_DEG);
  await captureEvidence(page, testInfo, "E-02.5-huesos-de-cerca-lateral", false);
});
