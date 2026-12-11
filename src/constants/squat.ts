import { RADIANS_PER_DEGREE } from "./units";

export const SQUAT_BARS = ["highBar", "lowBar", "frontBar"] as const;

export type SquatBar = (typeof SQUAT_BARS)[number];

export const BAR_ALONG_TORSO_HEIGHT_FRACTION: Record<SquatBar, number> = {
  highBar: 0.012,
  lowBar: -0.03,
  frontBar: 0.005,
};

export const BAR_BEHIND_TORSO_HEIGHT_FRACTION: Record<SquatBar, number> = {
  highBar: 0.045,
  lowBar: 0.05,
  frontBar: -0.055,
};

export const KNEE_TRAVEL_FACTOR: Record<SquatBar, number> = {
  highBar: 1,
  lowBar: 0.8,
  frontBar: 1.15,
};

export const SHIN_RAMP_THIGH_RAD = 100 * RADIANS_PER_DEGREE;

export const START_HIP_SHIFT_RAD = 10 * RADIANS_PER_DEGREE;

export const TORSO_MIN_RAD = -15 * RADIANS_PER_DEGREE;

export const TORSO_MAX_RAD = 88 * RADIANS_PER_DEGREE;

export const PELVIC_COMPENSATION_MAX_RAD = 30 * RADIANS_PER_DEGREE;

export const DEPTH_SHORTFALL_TOLERANCE_RAD = 0.5 * RADIANS_PER_DEGREE;
