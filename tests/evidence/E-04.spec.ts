import { test } from "@playwright/test";
import {
  OVERLAID_LATERAL_PATH,
  SINGLE_ACTOR_LATERAL_PATH,
  TWO_ACTORS_FRONTAL_PATH,
  TWO_ACTORS_LATERAL_PATH,
  TWO_ACTORS_POSTERIOR_PATH,
} from "../constants/actorLayout";
import { INTERACTION_TEST_TIMEOUT_MS } from "../constants/scene";
import { captureEvidence } from "../helpers/evidence";
import { openScene } from "../helpers/sceneControls";

test.describe.configure({ timeout: INTERACTION_TEST_TIMEOUT_MS });

test("[E-04.1][evidencia] en lateral, fémur corto y fémur largo uno al lado del otro", async ({
  page,
}, testInfo) => {
  await openScene(page, SINGLE_ACTOR_LATERAL_PATH);
  await captureEvidence(page, testInfo, "E-04.1-un-actor-lateral", false);
  await openScene(page, TWO_ACTORS_LATERAL_PATH);
  await captureEvidence(page, testInfo, "E-04.1-dos-actores-lateral", false);
});

test("[E-04.2][evidencia] en frontal y posterior, lado a lado en el ancho", async ({
  page,
}, testInfo) => {
  await openScene(page, TWO_ACTORS_FRONTAL_PATH);
  await captureEvidence(page, testInfo, "E-04.2-dos-actores-frontal", false);
  await openScene(page, TWO_ACTORS_POSTERIOR_PATH);
  await captureEvidence(page, testInfo, "E-04.2-dos-actores-posterior", false);
});

test("[E-04.3][evidencia] superpuestos, con B translúcido", async ({ page }, testInfo) => {
  await openScene(page, OVERLAID_LATERAL_PATH);
  await captureEvidence(page, testInfo, "E-04.3-superpuestos", false);
});
