import type { ParamRange } from "../../../constants/bodyParams";

export function clampToRange(value: number, { min, max }: ParamRange, fallback: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export function clampProgress(value: number): number {
  return clampToRange(value, { min: 0, max: 1 }, 0);
}
