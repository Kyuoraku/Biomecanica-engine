import { expect, type Page, test } from "@playwright/test";
import { PROTOTYPE_PATH } from "../../src/constants/routes";
import {
  BOTTOM_SCRUB_VALUE,
  DEPTH_WARNING_TEXT,
  FALLS_BACKWARD_TEXT,
  HIGH_BAR_SQUAT,
  HIP_FLEXION_CEILING_DEG,
  HIP_FLEXION_ROW,
  LONG_FEMUR_READOUT,
  LONG_FEMUR_WARNINGS,
  LOW_BAR_SQUAT,
  PROTOTYPE_TEST_TIMEOUT_MS,
  RENDER_SETTLE_MS,
  SHORT_FEMUR_READOUT,
  SHORT_FEMUR_WARNINGS,
  SQUAT_EXERCISES,
} from "../constants/prototypeSquat";
import { captureEvidence } from "../helpers/evidence";

test.describe.configure({ timeout: PROTOTYPE_TEST_TIMEOUT_MS });

async function squatBottom(page: Page, exercise: string) {
  if (!page.url().endsWith(PROTOTYPE_PATH)) {
    await page.goto(PROTOTYPE_PATH);
  }
  await page.locator("#ex").selectOption(exercise);
  await page.locator("#scrub").fill(BOTTOM_SCRUB_VALUE);
  await page.locator("#scrub").dispatchEvent("input");
  await page.waitForTimeout(RENDER_SETTLE_MS);
}

async function hipFlexion(page: Page, readout: string): Promise<number> {
  const row = page.locator(`${readout} tr`, { hasText: HIP_FLEXION_ROW });
  const text = (await row.locator("td").last().textContent()) ?? "";
  return Number.parseFloat(text);
}

test("[P-01.1][feliz] en el punto más bajo de las tres sentadillas ningún modelo pasa la flexión de cadera máxima más la compensación", async ({
  page,
}, testInfo) => {
  for (const exercise of SQUAT_EXERCISES) {
    await squatBottom(page, exercise);
    expect(await hipFlexion(page, LONG_FEMUR_READOUT)).toBeLessThanOrEqual(HIP_FLEXION_CEILING_DEG);
    expect(await hipFlexion(page, SHORT_FEMUR_READOUT)).toBeLessThanOrEqual(
      HIP_FLEXION_CEILING_DEG,
    );
  }
  await squatBottom(page, LOW_BAR_SQUAT);
  await captureEvidence(page, testInfo, "P-01.1-barra-baja-sin-atravesar-el-muslo", false);
});

test("[P-01.1][triste] el fémur corto con barra alta llega al fondo sin tocar el tope", async ({
  page,
}) => {
  await squatBottom(page, HIGH_BAR_SQUAT);
  expect(await hipFlexion(page, SHORT_FEMUR_READOUT)).toBeLessThan(HIP_FLEXION_CEILING_DEG);
  await expect(page.locator(SHORT_FEMUR_WARNINGS)).not.toContainText(DEPTH_WARNING_TEXT);
});

test("[P-01.2][feliz] el fémur largo con barra baja avisa que no llega a la profundidad pedida y no se cae", async ({
  page,
}, testInfo) => {
  await squatBottom(page, LOW_BAR_SQUAT);
  await expect(page.locator(LONG_FEMUR_WARNINGS)).toContainText(DEPTH_WARNING_TEXT);
  await expect(page.locator(LONG_FEMUR_WARNINGS)).not.toContainText(FALLS_BACKWARD_TEXT);
  await captureEvidence(page, testInfo, "P-01.2-aviso-de-profundidad", true);
});

test("[P-01.2][triste] el fémur corto con barra baja llega a la profundidad y no muestra el aviso", async ({
  page,
}) => {
  await squatBottom(page, LOW_BAR_SQUAT);
  await expect(page.locator(SHORT_FEMUR_WARNINGS)).not.toContainText(DEPTH_WARNING_TEXT);
});
