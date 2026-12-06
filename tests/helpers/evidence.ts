import { mkdirSync, writeFileSync } from "node:fs";
import type { Page, TestInfo } from "@playwright/test";
import {
  EVIDENCE_FOLDER,
  EVIDENCE_PR_VARIABLE,
  LOCAL_EVIDENCE_FOLDER,
} from "../constants/evidence";

export function evidenceFolder(pullRequest = process.env[EVIDENCE_PR_VARIABLE]): string {
  return pullRequest ? `${EVIDENCE_FOLDER}/pr-${pullRequest}` : LOCAL_EVIDENCE_FOLDER;
}

function evidencePath(testInfo: TestInfo, name: string, extension: string) {
  return `${evidenceFolder()}/${name}-${testInfo.project.name}.${extension}`;
}

export async function captureEvidence(
  page: Page,
  testInfo: TestInfo,
  name: string,
  fullPage = true,
): Promise<void> {
  await page.screenshot({ path: evidencePath(testInfo, name, "png"), fullPage });
}

export function writeEvidenceData(testInfo: TestInfo, name: string, data: unknown): void {
  mkdirSync(evidenceFolder(), { recursive: true });
  writeFileSync(
    evidencePath(testInfo, name, "json"),
    `${JSON.stringify(data, null, 2)}
`,
  );
}
