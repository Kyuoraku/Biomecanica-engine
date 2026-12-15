import { expect, type Page, test } from "@playwright/test";
import { SCENE_LABEL_ATTRIBUTE } from "../../src/constants/sceneLabels";
import { INTERACTION_TEST_TIMEOUT_MS } from "../constants/scene";
import {
  LABELS_PATH_COMPENSATION,
  LABELS_PATH_DEFAULT,
  LABELS_PATH_LATERAL,
  LABELS_PATH_NO_COMPENSATION,
  LABELS_PATH_PELVIS,
  LABELS_PATH_SCAPULA,
  LABELS_PATH_THREE_QUARTER,
  LABELS_PATH_VALUES_EN,
  ORBIT_DEGREES,
} from "../constants/sceneLabels";
import { captureEvidence } from "../helpers/evidence";
import { openScene, orbit } from "../helpers/sceneControls";

test.describe.configure({ timeout: INTERACTION_TEST_TIMEOUT_MS });

function label(page: Page, id: string) {
  return page.locator(`[${SCENE_LABEL_ATTRIBUTE}="${id}"]`).first();
}

test("[E-07.1][evidencia] las etiquetas acompañan al cuerpo al rotar", async ({
  page,
}, testInfo) => {
  await openScene(page, LABELS_PATH_LATERAL);
  await expect(label(page, "kneeFlexion")).toBeVisible();
  const before = await label(page, "kneeFlexion").boundingBox();
  await captureEvidence(page, testInfo, "E-07.1-etiquetas-lateral", false);
  await orbit(page, ORBIT_DEGREES);
  const after = await label(page, "kneeFlexion").boundingBox();
  expect(after?.x).not.toBe(before?.x);
  await captureEvidence(page, testInfo, "E-07.1-etiquetas-rotando", false);
  await openScene(page, LABELS_PATH_THREE_QUARTER);
  await captureEvidence(page, testInfo, "E-07.1-etiquetas-3-4", false);
});

test("[E-07.2][evidencia] valores de ángulos, brazos de momento, pelvis y escápulas", async ({
  page,
}, testInfo) => {
  await openScene(page, LABELS_PATH_VALUES_EN);
  await expect(label(page, "hipMomentArm")).toHaveText(/^\d+\.\d cm$/);
  await captureEvidence(page, testInfo, "E-07.2-valores-en-ingles", false);
  await openScene(page, LABELS_PATH_PELVIS);
  await expect(label(page, "pelvicTilt")).toBeVisible();
  await captureEvidence(page, testInfo, "E-07.2-inclinacion-pelvica", false);
  await openScene(page, LABELS_PATH_SCAPULA);
  await expect(label(page, "scapulaDistance")).toBeVisible();
  await captureEvidence(page, testInfo, "E-07.2-distancia-escapular", false);
});

test("[E-07.3][evidencia] el rótulo de compensación aparece solo con compensación", async ({
  page,
}, testInfo) => {
  await openScene(page, LABELS_PATH_COMPENSATION);
  await expect(label(page, "compensation")).toBeVisible();
  await captureEvidence(page, testInfo, "E-07.3-con-compensacion", false);
  await openScene(page, LABELS_PATH_NO_COMPENSATION);
  await expect(label(page, "kneeFlexion")).toBeVisible();
  await expect(label(page, "compensation")).toHaveCount(0);
  await captureEvidence(page, testInfo, "E-07.3-sin-compensacion", false);
});

test("[E-07.4][evidencia] las etiquetas arrancan apagadas y se prenden con el botón", async ({
  page,
}, testInfo) => {
  await openScene(page, LABELS_PATH_DEFAULT);
  await expect(label(page, "kneeFlexion")).toHaveCount(0);
  await captureEvidence(page, testInfo, "E-07.4-etiquetas-apagadas", false);
  const toggle = page.getByRole("button", { name: "Etiquetas" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(label(page, "kneeFlexion")).toBeVisible();
  await captureEvidence(page, testInfo, "E-07.4-etiquetas-prendidas", false);
});
