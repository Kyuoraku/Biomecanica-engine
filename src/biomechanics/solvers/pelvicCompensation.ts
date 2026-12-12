import { PELVIC_COMPENSATION_MAX_RAD } from "../../constants/squat";

export type PelvicCompensation = {
  compensationRad: number;
  pelvicTiltRad: number;
};

export function pelvicCompensation(
  hipFlexionRad: number,
  hipFlexionMaxRad: number,
  restingTiltRad: number,
): PelvicCompensation {
  const compensationRad = Math.min(
    PELVIC_COMPENSATION_MAX_RAD,
    Math.max(0, hipFlexionRad - hipFlexionMaxRad),
  );
  return { compensationRad, pelvicTiltRad: restingTiltRad - compensationRad };
}
