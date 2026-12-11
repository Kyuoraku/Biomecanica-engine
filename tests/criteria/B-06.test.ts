import { describe, expect, it } from "vitest";
import { buildModel } from "../../src/biomechanics/model/buildModel";
import { pelvicCompensation } from "../../src/biomechanics/solvers/pelvicCompensation";
import { createSquatSolver } from "../../src/biomechanics/solvers/squat/squatSolver";
import { WINTER_BODY_PARAMS } from "../../src/constants/bodyParams";
import { PRESET_IDS, PRESETS } from "../../src/constants/presets";
import { PELVIC_COMPENSATION_MAX_RAD, SQUAT_BARS } from "../../src/constants/squat";
import {
  ANGLE_PRECISION_DIGITS,
  ANTEVERSION_WITH_ROOM,
  BOTTOM,
  BOUNDARY_HIP_FLEXION_RAD,
  DEGREE,
  EXCESSIVE_HIP_FLEXION,
  HIP_FLEXION_MAX_STEPS_DEG,
  RESTING_TILTS_DEG,
  ROOMY_BARS,
  ROOMY_HIP_FLEXION_DEG,
} from "../constants/pelvicCompensation";

function bottomWithHipMax(hipFlexionDeg: number) {
  const model = buildModel({ ...WINTER_BODY_PARAMS, hipFlexionDeg });
  return { model, pose: createSquatSolver("highBar").solve(model, BOTTOM) };
}

describe("B-06 Compensación pélvica en sentadilla", () => {
  it("[B-06.1][feliz] con flexión de cadera máxima suficiente la compensación es 0", () => {
    for (const bar of ROOMY_BARS) {
      const model = buildModel({ ...WINTER_BODY_PARAMS, hipFlexionDeg: ROOMY_HIP_FLEXION_DEG });
      const pose = createSquatSolver(bar).solve(model, BOTTOM);
      expect(pose.hipFlexionRad).toBeLessThan(model.limits.hipFlexionRad);
      expect(pose.compensationRad).toBe(0);
    }
  });

  it("[B-06.1][triste] justo en el máximo todavía no hay compensación, y un grado más ya la hay", () => {
    expect(
      pelvicCompensation(BOUNDARY_HIP_FLEXION_RAD, BOUNDARY_HIP_FLEXION_RAD, 0).compensationRad,
    ).toBe(0);
    expect(
      pelvicCompensation(BOUNDARY_HIP_FLEXION_RAD + DEGREE, BOUNDARY_HIP_FLEXION_RAD, 0)
        .compensationRad,
    ).toBeCloseTo(DEGREE, ANGLE_PRECISION_DIGITS);
  });

  it("[B-06.2][feliz] al bajar la flexión de cadera máxima la compensación es igual al exceso", () => {
    let previous = -1;
    for (const hipFlexionDeg of HIP_FLEXION_MAX_STEPS_DEG) {
      const { model, pose } = bottomWithHipMax(hipFlexionDeg);
      const excess = Math.max(0, pose.hipFlexionRad - model.limits.hipFlexionRad);
      expect(pose.compensationRad).toBeCloseTo(
        Math.min(PELVIC_COMPENSATION_MAX_RAD, excess),
        ANGLE_PRECISION_DIGITS,
      );
      expect(pose.compensationRad).toBeGreaterThanOrEqual(previous);
      previous = pose.compensationRad;
    }
    expect(previous).toBeGreaterThan(0);
  });

  it("[B-06.2][triste] un exceso mayor a 30° se queda en 30°", () => {
    const { hipRad, maxRad } = EXCESSIVE_HIP_FLEXION;
    expect(pelvicCompensation(hipRad, maxRad, 0).compensationRad).toBe(PELVIC_COMPENSATION_MAX_RAD);
    const limited = buildModel(PRESETS.limitedHip);
    const pose = createSquatSolver("lowBar").solve(limited, BOTTOM);
    expect(pose.compensationRad).toBeLessThanOrEqual(PELVIC_COMPENSATION_MAX_RAD);
  });

  it("[B-06.3][feliz] la inclinación pélvica resultante es reposo − compensación", () => {
    for (const id of PRESET_IDS) {
      const model = buildModel(PRESETS[id]);
      for (const bar of SQUAT_BARS) {
        const pose = createSquatSolver(bar).solve(model, BOTTOM);
        expect(pose.angles.pelvicTiltRad).toBeCloseTo(
          model.pelvicTiltRad - pose.compensationRad,
          ANGLE_PRECISION_DIGITS,
        );
      }
    }
    for (const restDeg of RESTING_TILTS_DEG) {
      const { compensationRad, pelvicTiltRad } = pelvicCompensation(
        EXCESSIVE_HIP_FLEXION.hipRad,
        EXCESSIVE_HIP_FLEXION.maxRad,
        restDeg * DEGREE,
      );
      expect(pelvicTiltRad).toBeCloseTo(restDeg * DEGREE - compensationRad, ANGLE_PRECISION_DIGITS);
    }
  });

  it("[B-06.3][triste] sin compensación la pelvis queda en su reposo, no en 0: la anteversión se conserva", () => {
    const model = buildModel(ANTEVERSION_WITH_ROOM);
    const pose = createSquatSolver("frontBar").solve(model, BOTTOM);
    expect(pose.compensationRad).toBe(0);
    expect(pose.angles.pelvicTiltRad).toBe(model.pelvicTiltRad);
    expect(pose.angles.pelvicTiltRad).toBeGreaterThan(0);
  });
});
