export const POSITION_PRECISION_DIGITS = 9;

export const DEGREE = Math.PI / 180;

export const ZERO_ANGLES = { shinRad: 0, thighRad: 0, torsoRad: 0 } as const;

export const ANGLE_SAMPLES_DEG = [-15, 0, 12.5, 35, 60, 90, 120] as const;

export const EXTREME_ANGLES_RAD = [-Math.PI, 2 * Math.PI, 7.5] as const;

export const SMALL_SHIN_ANGLE_DEG = 1;

export const HORIZONTAL_THIGH_DEG = 90;

export const ALMOST_HORIZONTAL_THIGH_DEG = 89;
