import { DEFAULT_EXERCISE, EXERCISES } from "../../src/constants/exercises";
import { DEFAULT_VISUAL_AIDS } from "../../src/constants/visualAids";
import { defaultExerciseParams } from "../../src/exercise/exerciseParams";
import type { SceneMounter } from "../../src/ui/sceneMounter";

export const noopSceneMounter: SceneMounter = () => ({
  initialView: EXERCISES[DEFAULT_EXERCISE].defaultView,
  initialAids: DEFAULT_VISUAL_AIDS,
  initialExercise: defaultExerciseParams(DEFAULT_EXERCISE),
  setView() {},
  setAids() {},
  setExercise() {},
  dispose() {},
});
