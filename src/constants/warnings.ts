import { RADIANS_PER_DEGREE } from "./units";

export const LIMITED_ANKLE_THRESHOLD_RAD = 28 * RADIANS_PER_DEGREE;

export const DORSIFLEXION_AT_LIMIT_TOLERANCE_RAD = 0.5 * RADIANS_PER_DEGREE;

export const FRONT_BAR_ROLL_TORSO_RAD = 45 * RADIANS_PER_DEGREE;

export const GOOD_MORNING_TORSO_RAD = 55 * RADIANS_PER_DEGREE;

export const WARNING_IDS = [
  "squatPelvicCompensation",
  "hamstringLimit",
  "ankleLimitsKnee",
  "frontBarRolls",
  "goodMorning",
  "noBalance",
] as const;

export type WarningId = (typeof WARNING_IDS)[number];
