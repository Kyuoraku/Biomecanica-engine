import type { Vec3 } from "../biomechanics/kinematics/vector3";

export const GRIP_MODES = ["highBar", "lowBar", "frontBar", "hinge", "hanging"] as const;

export type GripMode = (typeof GRIP_MODES)[number];

export const GRIP_HALF_WIDTH_HEIGHT_FRACTION: Record<GripMode, number> = {
  highBar: 0.24,
  lowBar: 0.2,
  frontBar: 0.115,
  hinge: 0.11,
  hanging: 0.11,
};

export const ELBOW_POLES: Record<GripMode, Vec3> = {
  highBar: { x: -0.5, y: -1, z: 0.4 },
  lowBar: { x: -0.5, y: -1, z: 0.4 },
  frontBar: { x: 1, y: 0.5, z: 0.4 },
  hinge: { x: -1, y: 0, z: 0.3 },
  hanging: { x: -1, y: 0, z: 0.2 },
};

export const HANGING_REACH_RATIO = 0.99;

export const HANGING_HAND_OUTWARD_HEIGHT_FRACTION = 0.01;
