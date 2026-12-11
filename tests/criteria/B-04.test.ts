import { describe, expect, it } from "vitest";
import {
  forwardKinematics,
  type SagittalAngles,
} from "../../src/biomechanics/kinematics/forwardKinematics";
import { solveArm } from "../../src/biomechanics/kinematics/solveArm";
import type { Vec2 } from "../../src/biomechanics/kinematics/vector";
import {
  type ArmJoints,
  bodyCenterOfMass,
  segmentMassPoints,
  systemCenterOfMass,
} from "../../src/biomechanics/mass/centerOfMass";
import type { BodyModel } from "../../src/biomechanics/model/bodyModel";
import { buildModel } from "../../src/biomechanics/model/buildModel";
import { PRESET_IDS, PRESETS } from "../../src/constants/presets";
import {
  FOREARM_CENTER_FROM_ELBOW_FRACTION,
  SEGMENT_MASS_FRACTION,
} from "../../src/constants/segmentMasses";
import {
  BAR_OFFSET,
  FAR_BAR,
  HAND_SHIFT,
  HUGE_LOAD,
  LOADS,
  MASS_PRECISION_DIGITS,
  POSES,
  POSITION_PRECISION_DIGITS,
  SEGMENT_COUNT,
} from "../constants/centerOfMass";

function hangingArm(model: BodyModel, angles: SagittalAngles): ArmJoints {
  const { shoulder } = forwardKinematics(model, angles);
  const arm = solveArm(model, { ...shoulder, z: 0 }, "hanging", null);
  return { elbow: arm.elbow, hand: arm.wrist };
}

function bodyCenter(model: BodyModel, angles: SagittalAngles): Vec2 {
  return bodyCenterOfMass(model, forwardKinematics(model, angles), hangingArm(model, angles));
}

function cases(): { model: BodyModel; angles: SagittalAngles }[] {
  return PRESET_IDS.flatMap((id) =>
    POSES.map((angles) => ({ model: buildModel(PRESETS[id]), angles })),
  );
}

function expectSamePoint(actual: Vec2, expected: Vec2) {
  expect(actual.x).toBeCloseTo(expected.x, POSITION_PRECISION_DIGITS);
  expect(actual.y).toBeCloseTo(expected.y, POSITION_PRECISION_DIGITS);
}

describe("B-04 Centro de masa segmentario", () => {
  it("[B-04.1][feliz] las fracciones de masa suman 1, en la tabla y en los puntos que usa el cálculo", () => {
    const table = Object.values(SEGMENT_MASS_FRACTION).reduce((sum, mass) => sum + mass, 0);
    expect(table).toBeCloseTo(1, MASS_PRECISION_DIGITS);
    for (const { model, angles } of cases()) {
      const points = segmentMassPoints(
        model,
        forwardKinematics(model, angles),
        hangingArm(model, angles),
      );
      expect(points.reduce((sum, point) => sum + point.mass, 0)).toBeCloseTo(
        1,
        MASS_PRECISION_DIGITS,
      );
    }
  });

  it("[B-04.1][triste] ningún segmento falta ni se cuenta dos veces: mover la mano mueve el centro de masa solo lo que pesa el antebrazo", () => {
    const model = buildModel(PRESETS.average);
    const [angles] = POSES;
    const joints = forwardKinematics(model, angles);
    const arm = hangingArm(model, angles);
    const points = segmentMassPoints(model, joints, arm);
    expect(new Set(points.map((point) => point.segment)).size).toBe(SEGMENT_COUNT);
    expect(points.every((point) => point.mass > 0)).toBe(true);
    const before = bodyCenterOfMass(model, joints, arm);
    const after = bodyCenterOfMass(model, joints, {
      ...arm,
      hand: { x: arm.hand.x + HAND_SHIFT.x, y: arm.hand.y + HAND_SHIFT.y },
    });
    const weight = SEGMENT_MASS_FRACTION.forearmsHands * FOREARM_CENTER_FROM_ELBOW_FRACTION;
    expectSamePoint(
      { x: after.x - before.x, y: after.y - before.y },
      { x: weight * HAND_SHIFT.x, y: weight * HAND_SHIFT.y },
    );
  });

  it("[B-04.2][feliz] con carga 0 el centro de masa del sistema es el del cuerpo", () => {
    for (const { model, angles } of cases()) {
      const body = bodyCenter(model, angles);
      const bar = { x: body.x + BAR_OFFSET.x, y: body.y + BAR_OFFSET.y };
      expectSamePoint(systemCenterOfMass(body, { bodyWeightFraction: 0, position: bar }), body);
    }
  });

  it("[B-04.2][triste] sin carga, una barra lejísimos o ninguna barra no mueven el centro de masa", () => {
    const model = buildModel(PRESETS.average);
    const [angles] = POSES;
    const body = bodyCenter(model, angles);
    expectSamePoint(systemCenterOfMass(body, { bodyWeightFraction: 0, position: FAR_BAR }), body);
    expectSamePoint(systemCenterOfMass(body, null), body);
  });

  it("[B-04.3][feliz] con carga el centro de masa se desplaza hacia la barra en proporción a la carga", () => {
    for (const { model, angles } of cases()) {
      const body = bodyCenter(model, angles);
      const bar = { x: body.x + BAR_OFFSET.x, y: body.y + BAR_OFFSET.y };
      let previous = 0;
      for (const load of LOADS) {
        const system = systemCenterOfMass(body, { bodyWeightFraction: load, position: bar });
        const share = load / (1 + load);
        expectSamePoint(
          { x: system.x - body.x, y: system.y - body.y },
          { x: share * BAR_OFFSET.x, y: share * BAR_OFFSET.y },
        );
        const moved = Math.hypot(system.x - body.x, system.y - body.y);
        expect(moved).toBeGreaterThan(previous);
        previous = moved;
      }
    }
  });

  it("[B-04.3][triste] con la barra atrás el centro de masa va hacia atrás y con una carga enorme nunca pasa la barra", () => {
    const model = buildModel(PRESETS.average);
    const [angles] = POSES;
    const body = bodyCenter(model, angles);
    const behind = { x: body.x - BAR_OFFSET.x, y: body.y + BAR_OFFSET.y };
    const [load] = LOADS;
    expect(systemCenterOfMass(body, { bodyWeightFraction: load, position: behind }).x).toBeLessThan(
      body.x,
    );
    const heavy = systemCenterOfMass(body, { bodyWeightFraction: HUGE_LOAD, position: behind });
    expect(heavy.x).toBeGreaterThan(behind.x);
    expect(heavy.x).toBeLessThan(body.x);
    expect(heavy.y).toBeLessThan(behind.y);
  });
});
