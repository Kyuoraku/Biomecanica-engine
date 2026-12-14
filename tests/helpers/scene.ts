import { DEFAULT_EXERCISE, EXERCISES } from "../../src/constants/exercises";
import type { SceneMounter } from "../../src/ui/sceneMounter";

export const noopSceneMounter: SceneMounter = () => ({
  initialView: EXERCISES[DEFAULT_EXERCISE].defaultView,
  setView() {},
  setAids() {},
  dispose() {},
});
