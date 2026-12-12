import { PELVIC_COMPENSATION_MAX_RAD } from "../../constants/squat";

export type PelvicCompensation = {
  compensationRad: number;
  pelvicTiltRad: number;
};

export function pelvicCompensation(
  hipFlexionRad: number,
  hipFlexionMaxRad: number,
  restingTiltRad: number,
  compensationMaxRad: number = PELVIC_COMPENSATION_MAX_RAD,
): PelvicCompensation {
  const compensationRad = Math.min(
    compensationMaxRad,
    Math.max(0, hipFlexionRad - hipFlexionMaxRad),
  );
  return { compensationRad, pelvicTiltRad: restingTiltRad - compensationRad };
}
