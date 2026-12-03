import { expect, test } from "@playwright/test";
import { PROTOTYPE_PATH } from "../../src/constants/routes";
import es from "../../src/locales/es.json" with { type: "json" };
import {
  PROTOTYPE_CANVAS_SELECTOR,
  PROTOTYPE_RENDER_TIMEOUT_MS,
  PROTOTYPE_SETTLE_MS,
} from "../constants/prototype";
import { captureEvidence } from "../helpers/evidence";

test("[U-08.1][evidencia] el encabezado muestra el link al prototipo", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: es.home.prototypeLink })).toBeVisible();
  await captureEvidence(page, testInfo, "U-08", "U-08.1-link-al-prototipo");
});

test("[U-08.2][evidencia] el link abre el prototipo y su escena 3D se dibuja", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await page.getByRole("link", { name: es.home.prototypeLink }).click();
  await expect(page).toHaveURL(new RegExp(`${PROTOTYPE_PATH}$`));
  const canvas = page.locator(PROTOTYPE_CANVAS_SELECTOR).first();
  await expect(canvas).toBeVisible({ timeout: PROTOTYPE_RENDER_TIMEOUT_MS });
  await page.waitForTimeout(PROTOTYPE_SETTLE_MS);
  await captureEvidence(page, testInfo, "U-08", "U-08.2-prototipo-en-el-sitio", false);
});
