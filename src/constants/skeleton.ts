export const BONE_PROFILE: readonly (readonly [number, number])[] = [
  [0, 0],
  [1.5, 0.005],
  [1.9, 0.04],
  [1.4, 0.09],
  [0.85, 0.18],
  [0.72, 0.5],
  [0.85, 0.82],
  [1.4, 0.91],
  [1.9, 0.96],
  [1.5, 0.995],
  [0, 1],
];

export const BONE_RADIAL_SEGMENTS = 14;

export const BONE_COLOR = 0xe9dfca;

export const BONE_ROUGHNESS = 0.7;

export const BONE_RADIUS_HEIGHT_FRACTION = {
  femur: 0.012,
  tibia: 0.011,
  foot: 0.009,
  humerus: 0.008,
  forearm: 0.0065,
  hand: 0.006,
  spine: 0.008,
} as const;

export const HEAD_RADIUS_HEIGHT_FRACTION = 0.06;

export const SPHERE_WIDTH_SEGMENTS = 20;

export const SPHERE_HEIGHT_SEGMENTS = 14;

export const HAND_LENGTH_FOREARM_FRACTION = 0.35;

export const FOOT_HEIGHT_FRACTION = 0.4;
