export const POSITION_PRECISION_DIGITS = 9;

export const DEGREE = Math.PI / 180;

export const SQUAT_LIKE_ANGLES = {
  shinRad: 30 * DEGREE,
  thighRad: 95 * DEGREE,
  torsoRad: 40 * DEGREE,
} as const;

export const LOW_BAR_HANDS = { x: 0.08, y: 0.95 } as const;

export const FRONT_BAR_HANDS = { x: 0.25, y: 1.15 } as const;

export const ANIMATION_STEPS = 12;

export const ANIMATION_MAX_ANGLES = {
  shinRad: 35 * DEGREE,
  thighRad: 100 * DEGREE,
  torsoRad: 50 * DEGREE,
} as const;

export const LIMIT_POSE_ANGLES = {
  shinRad: 35 * DEGREE,
  thighRad: 92 * DEGREE,
  torsoRad: 63 * DEGREE,
} as const;

export const BROKEN_LOW_BAR_ANGLES = {
  shinRad: 28 * DEGREE,
  thighRad: 100 * DEGREE,
  torsoRad: 76 * DEGREE,
} as const;

export const LATERAL_DRAG_DEG = -39;

export const FRONTAL_DRAG_DEG = 90;

export const ARM_PRECISION_DIGITS = 4;

export const JOINT_PRECISION_DIGITS = 6;

export const ZERO_LENGTH_POINT = { x: 0.1, y: 0.5, z: 0.08 } as const;

export const ZERO_LENGTH_RADIUS = 0.01;
