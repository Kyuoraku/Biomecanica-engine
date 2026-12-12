import { describe, expect, it } from "vitest";
import type { BodyModel } from "../../src/biomechanics/model/bodyModel";
import { buildModel } from "../../src/biomechanics/model/buildModel";
import type { Pose } from "../../src/biomechanics/solvers/poseSolver";
import { createPelvicTiltSolver } from "../../src/biomechanics/solvers/standing/pelvicTiltSolver";
import { createScapulaSolver } from "../../src/biomechanics/solvers/standing/scapulaSolver";
import { PRESET_IDS, PRESETS } from "../../src/constants/presets";
import {
  ELEVATED_SHIFT_HEIGHT_FRACTION,
  PELVIC_AMPLITUDE_RANGE_RAD,
  PROTRACTED_MEDIAL_SHIFT_HEIGHT_FRACTION,
  SCAPULA_AMPLITUDE_RANGE,
  SCAPULA_MODES,
} from "../../src/constants/standing";
import {
  ANGLE_PRECISION_DIGITS,
  EXCESSIVE_PELVIC_AMPLITUDE_RAD,
  EXCESSIVE_SCAPULA_AMPLITUDE,
  FULL_SCAPULA_AMPLITUDE,
  INVALID_PROGRESS_VALUES,
  MIDFOOT_TOLERANCE_M,
  PELVIC_AMPLITUDE_RAD,
  POSITION_PRECISION_DIGITS,
  PROGRESS_SAMPLES,
  TINY_PELVIC_AMPLITUDE_RAD,
} from "../constants/standing";

const pelvis = createPelvicTiltSolver();
const retraction = createScapulaSolver("retraction");
const elevation = createScapulaSolver("elevation");

function balanced(model: BodyModel, pose: Pose) {
  expect(pose.solverStatus).toBe("ok");
  expect(Math.abs(pose.centerOfMass.x - model.foot.midfoot)).toBeLessThan(MIDFOOT_TOLERANCE_M);
}

function scapulaSeries(
  mode: (typeof SCAPULA_MODES)[number],
  model: BodyModel,
  range = FULL_SCAPULA_AMPLITUDE,
) {
  const solver = createScapulaSolver(mode);
  return PROGRESS_SAMPLES.map((progress) =>
    solver.solve(model, { progress, range, loadFraction: 0 }),
  );
}

describe("B-08 Pelvis y escápulas", () => {
  it("[B-08.1][feliz] de pie el centro de masa queda sobre el mediopié", () => {
    for (const id of PRESET_IDS) {
      const model = buildModel(PRESETS[id]);
      for (const progress of PROGRESS_SAMPLES) {
        balanced(
          model,
          pelvis.solve(model, { progress, range: PELVIC_AMPLITUDE_RAD, loadFraction: 0 }),
        );
      }
    }
  });

  it("[B-08.1][triste] con escápulas movidas o un progreso inválido sigue equilibrado y no se sale de la postura", () => {
    for (const id of PRESET_IDS) {
      const model = buildModel(PRESETS[id]);
      for (const mode of SCAPULA_MODES) {
        for (const pose of scapulaSeries(mode, model)) {
          balanced(model, pose);
        }
      }
      for (const progress of INVALID_PROGRESS_VALUES) {
        const pose = pelvis.solve(model, {
          progress,
          range: PELVIC_AMPLITUDE_RAD,
          loadFraction: 0,
        });
        balanced(model, pose);
        expect(Number.isFinite(pose.angles.pelvicTiltRad)).toBe(true);
      }
    }
  });

  it("[B-08.2][feliz] la inclinación pélvica va de reposo + amplitud a reposo − amplitud", () => {
    for (const id of PRESET_IDS) {
      const model = buildModel(PRESETS[id]);
      const tilts = PROGRESS_SAMPLES.map(
        (progress) =>
          pelvis.solve(model, { progress, range: PELVIC_AMPLITUDE_RAD, loadFraction: 0 }).angles
            .pelvicTiltRad,
      );
      expect(tilts[0]).toBeCloseTo(
        model.pelvicTiltRad + PELVIC_AMPLITUDE_RAD,
        ANGLE_PRECISION_DIGITS,
      );
      expect(tilts.at(-1)).toBeCloseTo(
        model.pelvicTiltRad - PELVIC_AMPLITUDE_RAD,
        ANGLE_PRECISION_DIGITS,
      );
      tilts.slice(1).forEach((tilt, index) => {
        expect(tilt).toBeLessThan(tilts[index] ?? Number.NaN);
      });
    }
  });

  it("[B-08.2][triste] una amplitud fuera de rango se ajusta al límite y una que no es número usa la de defecto", () => {
    const model = buildModel(PRESETS.average);
    const top = (range: number) =>
      pelvis.solve(model, { progress: 0, range, loadFraction: 0 }).angles.pelvicTiltRad;
    expect(top(EXCESSIVE_PELVIC_AMPLITUDE_RAD)).toBeCloseTo(
      PELVIC_AMPLITUDE_RANGE_RAD.max,
      ANGLE_PRECISION_DIGITS,
    );
    expect(top(TINY_PELVIC_AMPLITUDE_RAD)).toBeCloseTo(
      PELVIC_AMPLITUDE_RANGE_RAD.min,
      ANGLE_PRECISION_DIGITS,
    );
    expect(top(Number.NaN)).toBeCloseTo(PELVIC_AMPLITUDE_RAD, ANGLE_PRECISION_DIGITS);
  });

  it("[B-08.3][feliz] en retracción la distancia medial baja de forma monótona; en elevación el hombro sube con la escápula", () => {
    const model = buildModel(PRESETS.average);
    const retracting = scapulaSeries("retraction", model);
    retracting.slice(1).forEach((pose, index) => {
      expect(pose.scapula.medialDistance).toBeLessThan(
        retracting[index]?.scapula.medialDistance ?? Number.NaN,
      );
    });
    const elevating = scapulaSeries("elevation", model);
    elevating.slice(1).forEach((pose, index) => {
      const previous = elevating[index];
      expect(pose.scapula.vertical).toBeGreaterThan(previous?.scapula.vertical ?? Number.NaN);
      expect(pose.joints.shoulder.y - pose.scapula.vertical).toBeCloseTo(
        (previous?.joints.shoulder.y ?? Number.NaN) - (previous?.scapula.vertical ?? Number.NaN),
        3,
      );
      expect(pose.arms.shoulder.y).toBeCloseTo(pose.joints.shoulder.y, POSITION_PRECISION_DIGITS);
    });
  });

  it("[B-08.3][triste] los modos no se mezclan y la amplitud se ajusta al límite", () => {
    const model = buildModel(PRESETS.average);
    const neutralDistance = retraction.solve(model, { progress: 0.5, range: 0, loadFraction: 0 });
    for (const pose of scapulaSeries("retraction", model)) {
      expect(pose.scapula.vertical).toBe(0);
    }
    for (const pose of scapulaSeries("elevation", model)) {
      expect(pose.scapula.medialDistance).toBe(
        elevation.solve(model, { progress: 0, range: 1, loadFraction: 0 }).scapula.medialDistance,
      );
    }
    const [protracted] = scapulaSeries("retraction", model, EXCESSIVE_SCAPULA_AMPLITUDE);
    const [fullProtracted] = scapulaSeries("retraction", model, SCAPULA_AMPLITUDE_RANGE.max);
    expect(protracted?.scapula.medialDistance).toBe(fullProtracted?.scapula.medialDistance);
    const elevated = scapulaSeries("elevation", model, EXCESSIVE_SCAPULA_AMPLITUDE).at(-1);
    expect(elevated?.scapula.vertical).toBeCloseTo(
      ELEVATED_SHIFT_HEIGHT_FRACTION * model.height,
      POSITION_PRECISION_DIGITS,
    );
    expect(neutralDistance.scapula.medialDistance).toBeGreaterThan(0);
    expect(PROTRACTED_MEDIAL_SHIFT_HEIGHT_FRACTION).toBeGreaterThan(0);
  });
});
