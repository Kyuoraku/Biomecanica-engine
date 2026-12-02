export const LENGTH_TOLERANCE_M = 1e-4;

export const SHOULDER = { x: 0.02, y: 1.42, z: 0.19 } as const;

export const UPPER_ARM_M = 0.3255;

export const FOREARM_M = 0.341775;

export const REACHABLE_TARGETS = [
  { x: 0.1, y: 1.0, z: 0.2 },
  { x: 0.35, y: 1.5, z: 0.25 },
  { x: -0.2, y: 1.2, z: 0.4 },
  { x: 0.02, y: 1.6, z: 0.19 },
] as const;

export const FAR_TARGET = { x: 1.5, y: 0.2, z: 0.6 } as const;

export const POLES = [
  { x: -0.5, y: -1, z: 0.4 },
  { x: 1, y: 0.5, z: 0.4 },
  { x: -1, y: 0, z: 0.3 },
  { x: 0, y: 0, z: 1 },
] as const;

export const SHOULDER_HEIGHT_FROM_STANDING_M = 1.42;

export const BAR_IN_FRONT_OF_SHOULDER_M = 0.05;

export const BAR_BELOW_SHOULDER_M = 0.4;

export const NEAR_TARGET_OFFSET_M = 0.001;

export const REACH_PRECISION_DIGITS = 3;

export const DIRECTION_PRECISION_DIGITS = 6;
