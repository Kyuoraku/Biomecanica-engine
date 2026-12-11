export const SEGMENT_MASS_FRACTION = {
  feet: 0.029,
  shanks: 0.093,
  thighs: 0.2,
  trunk: 0.497,
  headNeck: 0.081,
  arms: 0.056,
  forearmsHands: 0.044,
} as const;

export type MassSegment = keyof typeof SEGMENT_MASS_FRACTION;

export const SHANK_CENTER_FROM_KNEE_FRACTION = 0.433;

export const THIGH_CENTER_FROM_HIP_FRACTION = 0.433;

export const TRUNK_CENTER_FROM_HIP_FRACTION = 0.5;

export const ARM_CENTER_FROM_SHOULDER_FRACTION = 0.436;

export const FOREARM_CENTER_FROM_ELBOW_FRACTION = 0.682;

export const FOOT_CENTER_ANKLE_HEIGHT_FRACTION = 0.5;
