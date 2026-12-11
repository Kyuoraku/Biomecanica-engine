import { describe, expect, it } from "vitest";
import type { BodyModel } from "../../src/biomechanics/model/bodyModel";
import { buildModel } from "../../src/biomechanics/model/buildModel";
import type { ExerciseInput, Pose } from "../../src/biomechanics/solvers/poseSolver";
import { squatLegAngles } from "../../src/biomechanics/solvers/squat/legAngles";
import { createSquatSolver } from "../../src/biomechanics/solvers/squat/squatSolver";
import { PRESET_IDS, PRESETS } from "../../src/constants/presets";
import { PELVIC_COMPENSATION_MAX_RAD, SQUAT_BARS, type SquatBar } from "../../src/constants/squat";
import {
  ANGLE_EPSILON_RAD,
  ANGLE_PRECISION_DIGITS,
  BOTTOM,
  DEFAULT_LOAD,
  DEFAULT_RANGE_RAD,
  EXCESSIVE_RANGE_RAD,
  FREE_DORSIFLEXION_CASE,
  IMPOSSIBLE_FRONT_LOAD,
  MIDFOOT_TOLERANCE_M,
  PROGRESS_SAMPLES,
  TOP,
} from "../constants/squat";

function solve(bar: SquatBar, model: BodyModel, input: ExerciseInput): Pose {
  return createSquatSolver(bar).solve(model, input);
}

function midfootError(model: BodyModel, pose: Pose): number {
  return Math.abs(pose.centerOfMass.x - model.foot.midfoot);
}

function lean(bar: SquatBar, presetId: (typeof PRESET_IDS)[number], input: ExerciseInput = BOTTOM) {
  return solve(bar, buildModel(PRESETS[presetId]), input).angles.torsoRad;
}

function allCases() {
  return SQUAT_BARS.flatMap((bar) =>
    PRESET_IDS.flatMap((id) => PROGRESS_SAMPLES.map((progress) => ({ bar, id, progress }))),
  );
}

describe("B-05 Solver de sentadilla", () => {
  it("[B-05.1][feliz] en p ∈ {0, 0,25, 0,5, 0,75, 1} el centro de masa queda a menos de 1 mm del mediopié", () => {
    for (const { bar, id, progress } of allCases()) {
      const model = buildModel(PRESETS[id]);
      const pose = solve(bar, model, {
        progress,
        range: DEFAULT_RANGE_RAD,
        loadFraction: DEFAULT_LOAD,
      });
      expect(pose.solverStatus).toBe("ok");
      expect(midfootError(model, pose)).toBeLessThan(MIDFOOT_TOLERANCE_M);
    }
  });

  it("[B-05.1][triste] con una carga imposible por delante no inventa una postura: avisa que se cae hacia adelante", () => {
    const model = buildModel(IMPOSSIBLE_FRONT_LOAD.params);
    const pose = solve("frontBar", model, IMPOSSIBLE_FRONT_LOAD.input);
    expect(pose.solverStatus).toBe("fallsForward");
    expect(pose.centerOfMass.x).toBeGreaterThan(model.foot.midfoot + MIDFOOT_TOLERANCE_M);
  });

  it("[B-05.2][feliz] a igual altura el fémur largo se inclina más que el corto en el punto más bajo", () => {
    for (const bar of SQUAT_BARS) {
      expect(lean(bar, "longFemur")).toBeGreaterThan(lean(bar, "shortFemur"));
    }
  });

  it("[B-05.2][triste] con el mismo fémur y otra pelvis la inclinación es la misma", () => {
    for (const bar of SQUAT_BARS) {
      expect(lean(bar, "anteversion")).toBeCloseTo(lean(bar, "average"), ANGLE_PRECISION_DIGITS);
    }
  });

  it("[B-05.3][feliz] barra baja da más inclinación que barra alta y barra frontal menos", () => {
    for (const id of PRESET_IDS) {
      expect(lean("lowBar", id)).toBeGreaterThan(lean("highBar", id));
      expect(lean("frontBar", id)).toBeLessThan(lean("highBar", id));
    }
  });

  it("[B-05.3][triste] sin carga la diferencia entre barra alta y baja se achica: la diferencia viene de dónde va la carga", () => {
    const unloaded = { ...BOTTOM, loadFraction: 0 };
    const withLoad = lean("lowBar", "average") - lean("highBar", "average");
    const withoutLoad = lean("lowBar", "average", unloaded) - lean("highBar", "average", unloaded);
    expect(withoutLoad).toBeLessThan(withLoad);
  });

  it("[B-05.4][feliz] con menos dorsiflexión, más inclinación", () => {
    for (const bar of SQUAT_BARS) {
      expect(lean(bar, "stiffAnkle")).toBeGreaterThan(lean(bar, "average"));
    }
  });

  it("[B-05.4][triste] de pie (p = 0) la dorsiflexión no cambia la inclinación", () => {
    for (const bar of SQUAT_BARS) {
      expect(lean(bar, "stiffAnkle", TOP)).toBeCloseTo(
        lean(bar, "average", TOP),
        ANGLE_PRECISION_DIGITS,
      );
    }
  });

  it("[B-05.5][feliz] la flexión de cadera nunca supera el máximo del modelo más 30° de compensación", () => {
    for (const { bar, id, progress } of allCases()) {
      const model = buildModel(PRESETS[id]);
      for (const range of [DEFAULT_RANGE_RAD, EXCESSIVE_RANGE_RAD]) {
        const pose = solve(bar, model, { progress, range, loadFraction: DEFAULT_LOAD });
        expect(pose.hipFlexionRad).toBeLessThanOrEqual(
          model.limits.hipFlexionRad + PELVIC_COMPENSATION_MAX_RAD + ANGLE_EPSILON_RAD,
        );
        expect(pose.compensationRad).toBeLessThanOrEqual(PELVIC_COMPENSATION_MAX_RAD);
      }
    }
  });

  it("[B-05.5][triste] con flexión de cadera de sobra la compensación es exactamente 0 y con la cadera limitada aparece", () => {
    const average = buildModel(PRESETS.average);
    const front = solve("frontBar", average, BOTTOM);
    expect(front.hipFlexionRad).toBeLessThan(average.limits.hipFlexionRad);
    expect(front.compensationRad).toBe(0);
    expect(front.angles.pelvicTiltRad).toBe(average.pelvicTiltRad);
    const limited = buildModel(PRESETS.limitedHip);
    const pose = solve("frontBar", limited, BOTTOM);
    expect(pose.compensationRad).toBeGreaterThan(0);
    expect(pose.angles.pelvicTiltRad).toBeCloseTo(
      limited.pelvicTiltRad - pose.compensationRad,
      ANGLE_PRECISION_DIGITS,
    );
  });

  it("[B-05.6][feliz] si no equilibra a la profundidad pedida usa la dorsiflexión libre y llega igual", () => {
    const model = buildModel(PRESETS.longFemur);
    const pose = solve("lowBar", model, FREE_DORSIFLEXION_CASE.input);
    const base = squatLegAngles(model, "lowBar", pose.depth.requestedRad, 0);
    expect(pose.angles.shinRad).toBeGreaterThan(base.shinRad);
    expect(pose.angles.shinRad).toBeLessThan(model.limits.ankleDorsiflexionRad);
    expect(pose.depth.limited).toBe(false);
    expect(pose.depth.reachedRad).toBe(pose.depth.requestedRad);
    expect(pose.solverStatus).toBe("ok");
    expect(midfootError(model, pose)).toBeLessThan(MIDFOOT_TOLERANCE_M);
  });

  it("[B-05.6][triste] si ni con toda la dorsiflexión alcanza, baja menos, equilibra e informa la profundidad alcanzada", () => {
    const model = buildModel(PRESETS.longFemur);
    const pose = solve("lowBar", model, BOTTOM);
    expect(pose.angles.shinRad).toBeCloseTo(
      model.limits.ankleDorsiflexionRad,
      ANGLE_PRECISION_DIGITS,
    );
    expect(pose.depth.limited).toBe(true);
    expect(pose.depth.reachedRad).toBeLessThan(pose.depth.requestedRad);
    expect(pose.depth.requestedRad).toBe(DEFAULT_RANGE_RAD);
    expect(pose.solverStatus).toBe("ok");
    expect(midfootError(model, pose)).toBeLessThan(MIDFOOT_TOLERANCE_M);
  });
});
