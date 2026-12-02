import type { Vec3 } from "../biomechanics/kinematics/vector3";

export const IK_REACH_MARGIN_M = 1e-4;

export const DEGENERATE_POLE_LENGTH_SQUARED = 1e-8;

export const FALLBACK_POLES: readonly Vec3[] = [
  { x: 0, y: -1, z: 0 },
  { x: -1, y: 0, z: 0 },
];

export const DEFAULT_REACH_DIRECTION: Vec3 = { x: 0, y: -1, z: 0 };
