import type { SceneMounter } from "../../src/ui/sceneMounter";

export const noopSceneMounter: SceneMounter = () => ({ dispose() {} });
