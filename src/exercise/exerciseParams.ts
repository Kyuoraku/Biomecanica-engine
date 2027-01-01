import type { ParamRange } from "../constants/bodyParams";
import { EXERCISES, type ExerciseId, LOADED_SOLVER_KINDS } from "../constants/exercises";
import { LOAD_RANGE } from "../constants/load";

export type ExerciseParams = {
  exercise: ExerciseId;
  range: number;
  load: number;
};

function clampTo(limits: ParamRange, value: number, fallback: number): number {
  return Number.isFinite(value) ? Math.min(limits.max, Math.max(limits.min, value)) : fallback;
}

export function isLoaded(exercise: ExerciseId): boolean {
  return LOADED_SOLVER_KINDS.includes(EXERCISES[exercise].solver.kind);
}

export function exerciseRange(exercise: ExerciseId, value?: number): number {
  const { limits, defaultValue } = EXERCISES[exercise].range;
  return value === undefined ? defaultValue : clampTo(limits, value, defaultValue);
}

export function exerciseLoad(exercise: ExerciseId, value?: number): number {
  if (!isLoaded(exercise)) {
    return 0;
  }
  const fallback = EXERCISES[exercise].loadFraction;
  return value === undefined ? fallback : clampTo(LOAD_RANGE, value, fallback);
}

export function defaultExerciseParams(exercise: ExerciseId): ExerciseParams {
  return { exercise, range: exerciseRange(exercise), load: exerciseLoad(exercise) };
}
