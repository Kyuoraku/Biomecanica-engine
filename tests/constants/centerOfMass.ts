export const DEGREE = Math.PI / 180;

export const MASS_PRECISION_DIGITS = 12;

export const POSITION_PRECISION_DIGITS = 9;

export const SEGMENT_COUNT = 7;

export const STANDING_ANGLES = { shinRad: 0, thighRad: 0, torsoRad: 0 } as const;

export const SQUAT_ANGLES = {
  shinRad: 30 * DEGREE,
  thighRad: 95 * DEGREE,
  torsoRad: 45 * DEGREE,
} as const;

export const POSES = [STANDING_ANGLES, SQUAT_ANGLES] as const;

export const BAR_OFFSET = { x: 0.04, y: 0.45 } as const;

export const FAR_BAR = { x: 10, y: -5 } as const;

export const LOADS = [0.25, 0.5, 1, 2] as const;

export const HUGE_LOAD = 100;

export const HAND_SHIFT = { x: 0.1, y: -0.05 } as const;
