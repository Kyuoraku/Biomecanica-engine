export const DEGREE = Math.PI / 180;

export const MIDFOOT_TOLERANCE_M = 0.001;

export const PROGRESS_SAMPLES = [0, 0.25, 0.5, 0.75, 1] as const;

export const PELVIC_AMPLITUDE_RAD = 14 * DEGREE;

export const EXCESSIVE_PELVIC_AMPLITUDE_RAD = 40 * DEGREE;

export const TINY_PELVIC_AMPLITUDE_RAD = 1 * DEGREE;

export const FULL_SCAPULA_AMPLITUDE = 1;

export const EXCESSIVE_SCAPULA_AMPLITUDE = 3;

export const ANGLE_PRECISION_DIGITS = 12;

export const POSITION_PRECISION_DIGITS = 12;

export const INVALID_PROGRESS_VALUES = [-0.5, 1.5, Number.NaN] as const;
