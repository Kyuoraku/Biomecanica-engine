import type { ParamRange } from "./bodyParams";
import { RADIANS_PER_DEGREE } from "./units";

export const STANDING_SHIN_MIN_RAD = -10 * RADIANS_PER_DEGREE;

export const STANDING_SHIN_MAX_RAD = 12 * RADIANS_PER_DEGREE;

export const PELVIC_AMPLITUDE_RANGE_RAD: ParamRange = {
  min: 4 * RADIANS_PER_DEGREE,
  max: 25 * RADIANS_PER_DEGREE,
};

export const SCAPULA_AMPLITUDE_RANGE: ParamRange = { min: 0.2, max: 1 };

export const PROTRACTED_MEDIAL_SHIFT_HEIGHT_FRACTION = 0.02;

export const RETRACTED_MEDIAL_SHIFT_HEIGHT_FRACTION = -0.016;

export const DEPRESSED_SHIFT_HEIGHT_FRACTION = -0.015;

export const ELEVATED_SHIFT_HEIGHT_FRACTION = 0.03;

export const SCAPULA_MODES = ["retraction", "elevation"] as const;

export type ScapulaMode = (typeof SCAPULA_MODES)[number];

export const PELVIC_AMPLITUDE_DEFAULT_RAD = 14 * RADIANS_PER_DEGREE;

export const SCAPULA_AMPLITUDE_DEFAULT = 1;
