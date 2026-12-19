import type { ParamRange } from "./bodyParams";
import type { CameraViewId } from "./cameraViews";
import type { GripMode } from "./grips";
import type { SquatBar } from "./squat";
import {
  PELVIC_AMPLITUDE_DEFAULT_RAD,
  PELVIC_AMPLITUDE_RANGE_RAD,
  SCAPULA_AMPLITUDE_DEFAULT,
  SCAPULA_AMPLITUDE_RANGE,
  type ScapulaMode,
} from "./standing";
import { PERCENT, RADIANS_PER_DEGREE } from "./units";

export type ExerciseSolver =
  | { kind: "squat"; bar: SquatBar }
  | { kind: "hinge" }
  | { kind: "pelvicTilt" }
  | { kind: "scapula"; mode: ScapulaMode };

export type RangeParameter = "depth" | "torsoInclination" | "pelvicAmplitude" | "scapulaAmplitude";

export type RangeUnit = "degrees" | "percent";

export type ExerciseRange = {
  parameter: RangeParameter;
  unit: RangeUnit;
  limits: ParamRange;
  defaultValue: number;
};

export type ExerciseSetup = {
  solver: ExerciseSolver;
  grip: GripMode;
  defaultView: CameraViewId;
  range: ExerciseRange;
  loadFraction: number;
};

const SQUAT_DEPTH: ExerciseRange = {
  parameter: "depth",
  unit: "degrees",
  limits: { min: 60 * RADIANS_PER_DEGREE, max: 125 * RADIANS_PER_DEGREE },
  defaultValue: 100 * RADIANS_PER_DEGREE,
};

const HINGE_TORSO: ExerciseRange = {
  parameter: "torsoInclination",
  unit: "degrees",
  limits: { min: 30 * RADIANS_PER_DEGREE, max: 90 * RADIANS_PER_DEGREE },
  defaultValue: 75 * RADIANS_PER_DEGREE,
};

const PELVIC_AMPLITUDE: ExerciseRange = {
  parameter: "pelvicAmplitude",
  unit: "degrees",
  limits: PELVIC_AMPLITUDE_RANGE_RAD,
  defaultValue: PELVIC_AMPLITUDE_DEFAULT_RAD,
};

const SCAPULA_AMPLITUDE: ExerciseRange = {
  parameter: "scapulaAmplitude",
  unit: "percent",
  limits: SCAPULA_AMPLITUDE_RANGE,
  defaultValue: SCAPULA_AMPLITUDE_DEFAULT,
};

export const EXERCISES = {
  squatHigh: {
    solver: { kind: "squat", bar: "highBar" },
    grip: "highBar",
    defaultView: "lateral",
    range: SQUAT_DEPTH,
    loadFraction: 1,
  },
  squatLow: {
    solver: { kind: "squat", bar: "lowBar" },
    grip: "lowBar",
    defaultView: "lateral",
    range: SQUAT_DEPTH,
    loadFraction: 1,
  },
  squatFront: {
    solver: { kind: "squat", bar: "frontBar" },
    grip: "frontBar",
    defaultView: "lateral",
    range: SQUAT_DEPTH,
    loadFraction: 0.8,
  },
  hinge: {
    solver: { kind: "hinge" },
    grip: "hinge",
    defaultView: "lateral",
    range: HINGE_TORSO,
    loadFraction: 0.6,
  },
  pelvicTilt: {
    solver: { kind: "pelvicTilt" },
    grip: "hanging",
    defaultView: "threeQuarter",
    range: PELVIC_AMPLITUDE,
    loadFraction: 0,
  },
  scapulaRetraction: {
    solver: { kind: "scapula", mode: "retraction" },
    grip: "hanging",
    defaultView: "posterior",
    range: SCAPULA_AMPLITUDE,
    loadFraction: 0,
  },
  scapulaElevation: {
    solver: { kind: "scapula", mode: "elevation" },
    grip: "hanging",
    defaultView: "posterior",
    range: SCAPULA_AMPLITUDE,
    loadFraction: 0,
  },
} as const satisfies Record<string, ExerciseSetup>;

export type ExerciseId = keyof typeof EXERCISES;

export const EXERCISE_IDS = Object.keys(EXERCISES) as ExerciseId[];

export const DEFAULT_EXERCISE: ExerciseId = "squatHigh";

export const LOADED_SOLVER_KINDS: readonly ExerciseSolver["kind"][] = ["squat", "hinge"];

export const RANGE_STEP: Record<RangeUnit, number> = {
  degrees: RADIANS_PER_DEGREE,
  percent: 0.05,
};

export const RANGE_UNIT_SIZE: Record<RangeUnit, number> = {
  degrees: RADIANS_PER_DEGREE,
  percent: 1 / PERCENT,
};
