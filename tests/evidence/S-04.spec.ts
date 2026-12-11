import { expect, type Page, test } from "@playwright/test";
import { READY_ATTRIBUTE } from "../../src/constants/scene";
import { INTERACTION_TEST_TIMEOUT_MS, SETTLE_MS } from "../constants/scene";
import {
  BOTTOM_PAUSED_PATH,
  INVALID_PAUSED_PATH,
  MIDDLE_PAUSED_PATH,
  SAME_URL_CAPTURES,
} from "../constants/urlState";
import { captureEvidence } from "../helpers/evidence";

test.describe.configure({ timeout: INTERACTION_TEST_TIMEOUT_MS });

const canvasSelector = `canvas[${READY_ATTRIBUTE}="true"]`;

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator(canvasSelector)).toBeVisible();
  await page.waitForTimeout(SETTLE_MS);
}

async function captureCanvas(page: Page, path: string): Promise<Buffer> {
  await open(page, path);
  return page.locator(canvasSelector).screenshot();
}

test("[S-04.1][evidencia] ?ex=squatHigh&t=1&anim=0 muestra la sentadilla pausada en el punto más bajo", async ({
  page,
}, testInfo) => {
  await open(page, BOTTOM_PAUSED_PATH);
  await captureEvidence(page, testInfo, "S-04.1-sentadilla-pausada-abajo", false);
  const first = await page.locator(canvasSelector).screenshot();
  await page.waitForTimeout(SETTLE_MS);
  expect((await page.locator(canvasSelector).screenshot()).equals(first)).toBe(true);
});

test("[S-04.2][feliz] dos capturas de la misma URL son idénticas píxel a píxel", async ({
  page,
}, testInfo) => {
  const captures: Buffer[] = [];
  for (let index = 0; index < SAME_URL_CAPTURES; index += 1) {
    captures.push(await captureCanvas(page, BOTTOM_PAUSED_PATH));
  }
  const [first, second] = captures;
  expect(first?.equals(second ?? Buffer.alloc(0))).toBe(true);
  await captureEvidence(page, testInfo, "S-04.2-segunda-carga-identica", false);
});

test("[S-04.2][triste] con otro instante la captura cambia, así que la comparación no es trivial", async ({
  page,
}) => {
  const bottom = await captureCanvas(page, BOTTOM_PAUSED_PATH);
  const middle = await captureCanvas(page, MIDDLE_PAUSED_PATH);
  expect(bottom.equals(middle)).toBe(false);
});

test("[S-04.3][evidencia] con parámetros inválidos la escena se dibuja igual, con los valores por defecto", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await open(page, INVALID_PAUSED_PATH);
  await captureEvidence(page, testInfo, "S-04.3-parametros-invalidos", false);
  expect(errors).toEqual([]);
});
