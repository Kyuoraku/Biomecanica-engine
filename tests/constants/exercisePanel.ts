import type { ExerciseId } from "../../src/constants/exercises";

export const SPEC_RANGES: Record<ExerciseId, { min: number; max: number; value: number }> = {
  squatHigh: { min: 60, max: 125, value: 100 },
  squatLow: { min: 60, max: 125, value: 100 },
  squatFront: { min: 60, max: 125, value: 100 },
  hinge: { min: 30, max: 90, value: 75 },
  pelvicTilt: { min: 4, max: 25, value: 14 },
  scapulaRetraction: { min: 20, max: 100, value: 100 },
  scapulaElevation: { min: 20, max: 100, value: 100 },
};

export const SPEC_DEFAULT_LOADS: Partial<Record<ExerciseId, number>> = {
  squatHigh: 100,
  squatLow: 100,
  squatFront: 80,
  hinge: 60,
};

export const UNLOADED_EXERCISES: ExerciseId[] = [
  "pelvicTilt",
  "scapulaRetraction",
  "scapulaElevation",
];

export const SPEC_EXERCISE_COUNT = 7;

export const SHALLOW_DEPTH_DEG = 70;

export const HEAVY_LOAD_PERCENT = 180;

export const PARAMS_PATH_DEFAULT = "/?anim=0&t=1&cam=lateral";

export const PARAMS_PATH_HINGE = "/?ex=hinge&anim=0&t=1";

export const PARAMS_PATH_PELVIS = "/?ex=pelvicTilt&anim=0&t=1";

export const PARAMS_PATH_SHALLOW = "/?ex=squatHigh&range=70&anim=0&t=1&cam=lateral";
