import { WINTER_BODY_PARAMS } from "../../src/constants/bodyParams";

export const ROOMY_HIP_FLEXION_DEG = 140;

export const DEGREE = Math.PI / 180;

export const ANGLE_PRECISION_DIGITS = 12;

export const BOTTOM = { progress: 1, range: 100 * DEGREE, loadFraction: 1 } as const;

export const HIP_FLEXION_MAX_STEPS_DEG = [140, 130, 125, 120, 115, 110] as const;

export const EXCESSIVE_HIP_FLEXION = { hipRad: 200 * DEGREE, maxRad: 100 * DEGREE } as const;

export const BOUNDARY_HIP_FLEXION_RAD = 110 * DEGREE;

export const RESTING_TILTS_DEG = [-12, 0, 14, 22] as const;

export const ANTEVERSION_WITH_ROOM = {
  ...WINTER_BODY_PARAMS,
  pelvicTiltDeg: 14,
  hipFlexionDeg: ROOMY_HIP_FLEXION_DEG,
};

export const ROOMY_BARS = ["highBar", "frontBar"] as const;
