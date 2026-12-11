import type { SquatBar } from "./squat";
import { RADIANS_PER_DEGREE } from "./units";

export type SquatExercise = {
  bar: SquatBar;
  rangeRad: number;
  loadFraction: number;
};

export const SQUAT_EXERCISES = {
  squatHigh: { bar: "highBar", rangeRad: 100 * RADIANS_PER_DEGREE, loadFraction: 1 },
  squatLow: { bar: "lowBar", rangeRad: 100 * RADIANS_PER_DEGREE, loadFraction: 1 },
  squatFront: { bar: "frontBar", rangeRad: 100 * RADIANS_PER_DEGREE, loadFraction: 0.8 },
} as const satisfies Record<string, SquatExercise>;

export type ExerciseId = keyof typeof SQUAT_EXERCISES;

export const DEFAULT_EXERCISE: ExerciseId = "squatHigh";
