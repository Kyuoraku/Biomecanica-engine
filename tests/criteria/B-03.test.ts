import { describe, expect, it } from "vitest";
import { solveArm } from "../../src/biomechanics/kinematics/solveArm";
import { type TwoBoneIkResult, twoBoneIk } from "../../src/biomechanics/kinematics/twoBoneIk";
import {
  dot,
  length,
  normalize,
  scale,
  subtract,
  type Vec3,
} from "../../src/biomechanics/kinematics/vector3";
import { buildModel } from "../../src/biomechanics/model/buildModel";
import { GRIP_MODES } from "../../src/constants/grips";
import { PRESET_IDS, PRESETS } from "../../src/constants/presets";
import {
  BAR_BELOW_SHOULDER_M,
  BAR_IN_FRONT_OF_SHOULDER_M,
  DIRECTION_PRECISION_DIGITS,
  FAR_TARGET,
  FOREARM_M,
  LENGTH_TOLERANCE_M,
  NEAR_TARGET_OFFSET_M,
  POLES,
  REACH_PRECISION_DIGITS,
  REACHABLE_TARGETS,
  SHOULDER,
  SHOULDER_HEIGHT_FROM_STANDING_M,
  UPPER_ARM_M,
} from "../constants/armIk";

function solve(target: Vec3, pole: Vec3): TwoBoneIkResult {
  return twoBoneIk({
    root: SHOULDER,
    target,
    upperLength: UPPER_ARM_M,
    lowerLength: FOREARM_M,
    pole,
  });
}

function expectLengths(
  root: Vec3,
  result: { middle: Vec3; end: Vec3 },
  upper: number,
  lower: number,
) {
  expect(Math.abs(length(subtract(result.middle, root)) - upper)).toBeLessThan(LENGTH_TOLERANCE_M);
  expect(Math.abs(length(subtract(result.end, result.middle)) - lower)).toBeLessThan(
    LENGTH_TOLERANCE_M,
  );
}

function elbowSide(result: TwoBoneIkResult, target: Vec3, pole: Vec3): number {
  const axis = normalize(subtract(target, SHOULDER));
  const poleAcross = subtract(pole, scale(axis, dot(pole, axis)));
  const fromShoulder = subtract(result.middle, SHOULDER);
  const elbowAcross = subtract(fromShoulder, scale(axis, dot(fromShoulder, axis)));
  return dot(elbowAcross, poleAcross);
}

function barInFrontOf(shoulder: Vec3) {
  return {
    x: shoulder.x + BAR_IN_FRONT_OF_SHOULDER_M,
    y: shoulder.y - BAR_BELOW_SHOULDER_M,
  };
}

describe("B-03 Cinemática inversa de brazos", () => {
  it("[B-03.1][feliz] brazo y antebrazo conservan su largo con error menor a 0,1 mm", () => {
    for (const target of REACHABLE_TARGETS) {
      for (const pole of POLES) {
        expectLengths(SHOULDER, solve(target, pole), UPPER_ARM_M, FOREARM_M);
      }
    }
    for (const id of PRESET_IDS) {
      const model = buildModel(PRESETS[id]);
      const shoulder = { x: 0, y: SHOULDER_HEIGHT_FROM_STANDING_M, z: SHOULDER.z };
      for (const mode of GRIP_MODES) {
        const arm = solveArm(model, shoulder, mode, barInFrontOf(shoulder));
        expectLengths(
          shoulder,
          { middle: arm.elbow, end: arm.wrist },
          model.lengths.arm,
          model.lengths.forearm,
        );
      }
    }
  });

  it("[B-03.1][triste] con el objetivo lejos, en el hombro o pegado, los segmentos tampoco se estiran ni dan NaN", () => {
    for (const target of [
      FAR_TARGET,
      SHOULDER,
      { ...SHOULDER, y: SHOULDER.y - NEAR_TARGET_OFFSET_M },
    ]) {
      const result = solve(target, POLES[0]);
      expectLengths(SHOULDER, result, UPPER_ARM_M, FOREARM_M);
      for (const point of [result.middle, result.end]) {
        expect(Number.isFinite(point.x + point.y + point.z)).toBe(true);
      }
    }
  });

  it("[B-03.2][feliz] si el objetivo está al alcance, la mano llega al objetivo", () => {
    for (const target of REACHABLE_TARGETS) {
      for (const pole of POLES) {
        const result = solve(target, pole);
        expect(result.reached).toBe(true);
        expect(length(subtract(result.end, target))).toBeLessThan(LENGTH_TOLERANCE_M);
      }
    }
    const model = buildModel(PRESETS.average);
    const shoulder = { x: 0, y: SHOULDER_HEIGHT_FROM_STANDING_M, z: SHOULDER.z };
    for (const mode of GRIP_MODES) {
      const arm = solveArm(model, shoulder, mode, barInFrontOf(shoulder));
      expect(arm.reached).toBe(true);
      expect(length(subtract(arm.wrist, arm.target))).toBeLessThan(LENGTH_TOLERANCE_M);
    }
  });

  it("[B-03.2][triste] si el objetivo está fuera de alcance la mano no llega y el brazo queda extendido hacia él", () => {
    const result = solve(FAR_TARGET, POLES[0]);
    expect(result.reached).toBe(false);
    expect(length(subtract(result.end, FAR_TARGET))).toBeGreaterThan(LENGTH_TOLERANCE_M);
    const reach = subtract(result.end, SHOULDER);
    expect(length(reach)).toBeCloseTo(UPPER_ARM_M + FOREARM_M, REACH_PRECISION_DIGITS);
    expect(dot(normalize(reach), normalize(subtract(FAR_TARGET, SHOULDER)))).toBeCloseTo(
      1,
      DIRECTION_PRECISION_DIGITS,
    );
  });

  it("[B-03.3][feliz] el codo queda del lado del vector de polo", () => {
    for (const target of REACHABLE_TARGETS) {
      for (const pole of POLES) {
        const result = solve(target, pole);
        const axis = normalize(subtract(target, SHOULDER));
        const poleAcross = length(subtract(pole, scale(axis, dot(pole, axis))));
        if (poleAcross > LENGTH_TOLERANCE_M) {
          expect(elbowSide(result, target, pole)).toBeGreaterThan(0);
        }
      }
    }
  });

  it("[B-03.3][triste] con el polo invertido el codo cambia de lado y con un polo sobre la línea del brazo igual queda definido", () => {
    for (const target of REACHABLE_TARGETS) {
      const pole = POLES[0];
      const flipped = scale(pole, -1);
      expect(elbowSide(solve(target, flipped), target, pole)).toBeLessThan(0);
    }
    const target = REACHABLE_TARGETS[0];
    const alongArm = subtract(target, SHOULDER);
    const result = solve(target, alongArm);
    expectLengths(SHOULDER, result, UPPER_ARM_M, FOREARM_M);
    expect(length(subtract(result.end, target))).toBeLessThan(LENGTH_TOLERANCE_M);
  });
});
