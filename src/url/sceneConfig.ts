import { DEFAULT_EXERCISE, type ExerciseId, SQUAT_EXERCISES } from "../constants/exercises";
import { DEFAULT_MODEL_A_PRESET, PRESET_IDS, type PresetId } from "../constants/presets";
import { ANIMATION_OFF_VALUE, DEFAULT_PROGRESS, URL_PARAMS } from "../constants/url";

export type SceneConfig = {
  exercise: ExerciseId;
  progress: number;
  animate: boolean;
  modelA: PresetId;
};

function isExercise(value: string | null): value is ExerciseId {
  return value !== null && Object.hasOwn(SQUAT_EXERCISES, value);
}

function isPreset(value: string | null): value is PresetId {
  return value !== null && (PRESET_IDS as readonly string[]).includes(value);
}

function parseProgress(value: string | null): number {
  if (value === null || value.trim() === "") {
    return DEFAULT_PROGRESS;
  }
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(1, Math.max(0, number)) : DEFAULT_PROGRESS;
}

export function parseSceneConfig(search: string): SceneConfig {
  const params = new URLSearchParams(search);
  const exercise = params.get(URL_PARAMS.exercise);
  const modelA = params.get(URL_PARAMS.modelA);
  return {
    exercise: isExercise(exercise) ? exercise : DEFAULT_EXERCISE,
    progress: parseProgress(params.get(URL_PARAMS.time)),
    animate: params.get(URL_PARAMS.animate) !== ANIMATION_OFF_VALUE,
    modelA: isPreset(modelA) ? modelA : DEFAULT_MODEL_A_PRESET,
  };
}
