import type { CameraViewId } from "./cameraViews";
import type { GripMode } from "./grips";
import type { SquatBar } from "./squat";
import {
  PELVIC_AMPLITUDE_DEFAULT_RAD,
  SCAPULA_AMPLITUDE_DEFAULT,
  type ScapulaMode,
} from "./standing";
import { RADIANS_PER_DEGREE } from "./units";

export type ExerciseSolver =
  | { kind: "squat"; bar: SquatBar }
  | { kind: "pelvicTilt" }
  | { kind: "scapula"; mode: ScapulaMode };

export type ExerciseSetup = {
  solver: ExerciseSolver;
  grip: GripMode;
  defaultView: CameraViewId;
  rangeRad: number;
  loadFraction: number;
};

export const EXERCISES = {
  squatHigh: {
    solver: { kind: "squat", bar: "highBar" },
    grip: "highBar",
    defaultView: "lateral",
    rangeRad: 100 * RADIANS_PER_DEGREE,
    loadFraction: 1,
  },
  squatLow: {
    solver: { kind: "squat", bar: "lowBar" },
    grip: "lowBar",
    defaultView: "lateral",
    rangeRad: 100 * RADIANS_PER_DEGREE,
    loadFraction: 1,
  },
  squatFront: {
    solver: { kind: "squat", bar: "frontBar" },
    grip: "frontBar",
    defaultView: "lateral",
    rangeRad: 100 * RADIANS_PER_DEGREE,
    loadFraction: 0.8,
  },
  pelvicTilt: {
    solver: { kind: "pelvicTilt" },
    grip: "hanging",
    defaultView: "threeQuarter",
    rangeRad: PELVIC_AMPLITUDE_DEFAULT_RAD,
    loadFraction: 0,
  },
  scapulaRetraction: {
    solver: { kind: "scapula", mode: "retraction" },
    grip: "hanging",
    defaultView: "posterior",
    rangeRad: SCAPULA_AMPLITUDE_DEFAULT,
    loadFraction: 0,
  },
  scapulaElevation: {
    solver: { kind: "scapula", mode: "elevation" },
    grip: "hanging",
    defaultView: "posterior",
    rangeRad: SCAPULA_AMPLITUDE_DEFAULT,
    loadFraction: 0,
  },
} as const satisfies Record<string, ExerciseSetup>;

export type ExerciseId = keyof typeof EXERCISES;

export const DEFAULT_EXERCISE: ExerciseId = "squatHigh";
