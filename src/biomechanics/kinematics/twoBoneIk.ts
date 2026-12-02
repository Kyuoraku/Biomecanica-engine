import {
  DEFAULT_REACH_DIRECTION,
  DEGENERATE_POLE_LENGTH_SQUARED,
  FALLBACK_POLES,
  IK_REACH_MARGIN_M,
} from "../../constants/armIk";
import { add, dot, length, normalize, scale, subtract, type Vec3 } from "./vector3";

export type TwoBoneIkInput = {
  root: Vec3;
  target: Vec3;
  upperLength: number;
  lowerLength: number;
  pole: Vec3;
};

export type TwoBoneIkResult = {
  middle: Vec3;
  end: Vec3;
  reached: boolean;
};

function perpendicularTo(direction: Vec3, candidates: readonly Vec3[]): Vec3 {
  for (const candidate of candidates) {
    const perpendicular = subtract(candidate, scale(direction, dot(candidate, direction)));
    if (dot(perpendicular, perpendicular) >= DEGENERATE_POLE_LENGTH_SQUARED) {
      return normalize(perpendicular);
    }
  }
  return { x: 0, y: 0, z: 1 };
}

export function twoBoneIk({
  root,
  target,
  upperLength,
  lowerLength,
  pole,
}: TwoBoneIkInput): TwoBoneIkResult {
  const toTarget = subtract(target, root);
  const targetDistance = length(toTarget);
  const minReach = Math.abs(upperLength - lowerLength) + IK_REACH_MARGIN_M;
  const maxReach = upperLength + lowerLength - IK_REACH_MARGIN_M;
  const reach = Math.min(maxReach, Math.max(minReach, targetDistance));
  const direction = targetDistance === 0 ? DEFAULT_REACH_DIRECTION : normalize(toTarget);
  const along = (upperLength ** 2 - lowerLength ** 2 + reach ** 2) / (2 * reach);
  const offset = Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2));
  const bend = perpendicularTo(direction, [pole, ...FALLBACK_POLES]);
  const middle = add(add(root, scale(direction, along)), scale(bend, offset));
  const end = add(
    middle,
    scale(normalize(subtract(add(root, scale(direction, reach)), middle)), lowerLength),
  );
  return { middle, end, reached: targetDistance <= upperLength + lowerLength };
}
