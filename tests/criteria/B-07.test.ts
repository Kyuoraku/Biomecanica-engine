import { describe, expect, it } from "vitest";
import { buildModel } from "../../src/biomechanics/model/buildModel";
import { hingeHandTarget } from "../../src/biomechanics/solvers/hinge/hingeHands";
import { createHingeSolver } from "../../src/biomechanics/solvers/hinge/hingeSolver";
import { WINTER_BODY_PARAMS } from "../../src/constants/bodyParams";
import { HANGING_REACH_RATIO } from "../../src/constants/grips";
import { LUMBAR_COMPENSATION_MAX_RAD } from "../../src/constants/hinge";
import { PRESET_IDS, PRESETS } from "../../src/constants/presets";
import {
  BOTTOM,
  DEFAULT_LOAD,
  DEFAULT_RANGE_RAD,
  FAR_SHOULDER_HEIGHT_M,
  FAR_SHOULDER_OFFSET_M,
  HAMSTRING_LIMITS_DEG,
  HEAVY_LOAD,
  LOOSE_HAMSTRINGS_DEG,
  MIDFOOT_TOLERANCE_M,
  PROGRESS_SAMPLES,
  SHALLOW,
  SHOULDER_HALF_WIDTH_FRACTION,
} from "../constants/hinge";

const solver = createHingeSolver();

function presetCases() {
  return PRESET_IDS.flatMap((id) =>
    PROGRESS_SAMPLES.map((progress) => ({ model: buildModel(PRESETS[id]), progress })),
  );
}

describe("B-07 Solver de bisagra / RDL", () => {
  it("[B-07.1][feliz] el centro de masa queda a menos de 1 mm del mediopié en todo el recorrido", () => {
    for (const { model, progress } of presetCases()) {
      const pose = solver.solve(model, {
        progress,
        range: DEFAULT_RANGE_RAD,
        loadFraction: DEFAULT_LOAD,
      });
      expect(pose.solverStatus).toBe("ok");
      expect(Math.abs(pose.centerOfMass.x - model.foot.midfoot)).toBeLessThan(MIDFOOT_TOLERANCE_M);
    }
  });

  it("[B-07.1][triste] sin carga o con una carga enorme también equilibra, y sin carga no hay barra", () => {
    for (const { model, progress } of presetCases()) {
      for (const loadFraction of [0, HEAVY_LOAD]) {
        const pose = solver.solve(model, { progress, range: DEFAULT_RANGE_RAD, loadFraction });
        expect(pose.solverStatus).toBe("ok");
        expect(Math.abs(pose.centerOfMass.x - model.foot.midfoot)).toBeLessThan(
          MIDFOOT_TOLERANCE_M,
        );
        expect(pose.bar === null).toBe(loadFraction === 0);
      }
    }
  });

  it("[B-07.2][feliz] la barra queda en la vertical del mediopié", () => {
    for (const { model, progress } of presetCases()) {
      const pose = solver.solve(model, {
        progress,
        range: DEFAULT_RANGE_RAD,
        loadFraction: DEFAULT_LOAD,
      });
      expect(Math.abs((pose.bar?.x ?? Number.NaN) - model.foot.midfoot)).toBeLessThan(
        MIDFOOT_TOLERANCE_M,
      );
      expect(pose.bar?.y ?? Number.NaN).toBeLessThan(pose.joints.shoulder.y);
    }
  });

  it("[B-07.2][triste] si el mediopié quedara fuera del alcance, la mano va lo más cerca posible sin estirar el brazo", () => {
    const model = buildModel(PRESETS.average);
    const half = SHOULDER_HALF_WIDTH_FRACTION * model.height;
    const reach = (model.lengths.arm + model.lengths.forearm) * HANGING_REACH_RATIO;
    for (const direction of [1, -1]) {
      const shoulder = {
        x: model.foot.midfoot - direction * FAR_SHOULDER_OFFSET_M,
        y: FAR_SHOULDER_HEIGHT_M,
      };
      const hand = hingeHandTarget(model, shoulder, half);
      expect(Math.hypot(hand.x - shoulder.x, hand.y - shoulder.y)).toBeLessThanOrEqual(reach);
      expect(Math.sign(hand.x - shoulder.x)).toBe(direction);
      expect(Math.abs(hand.x - model.foot.midfoot)).toBeGreaterThan(MIDFOOT_TOLERANCE_M);
    }
  });

  it("[B-07.3][feliz] bajar el límite de isquios aumenta la compensación lumbar", () => {
    let previous = -1;
    for (const hamstringLimitDeg of HAMSTRING_LIMITS_DEG) {
      const model = buildModel({ ...WINTER_BODY_PARAMS, hamstringLimitDeg });
      const pose = solver.solve(model, BOTTOM);
      expect(pose.compensationRad).toBeGreaterThanOrEqual(previous);
      expect(pose.angles.pelvicTiltRad).toBeCloseTo(model.pelvicTiltRad - pose.compensationRad);
      previous = pose.compensationRad;
    }
    expect(previous).toBeGreaterThan(0);
  });

  it("[B-07.3][triste] con isquios de sobra no hay compensación y nunca pasa de 35°", () => {
    const loose = buildModel({ ...WINTER_BODY_PARAMS, hamstringLimitDeg: LOOSE_HAMSTRINGS_DEG });
    expect(solver.solve(loose, SHALLOW).compensationRad).toBe(0);
    const tight = buildModel({
      ...WINTER_BODY_PARAMS,
      hamstringLimitDeg: HAMSTRING_LIMITS_DEG.at(-1) ?? 0,
    });
    expect(solver.solve(tight, BOTTOM).compensationRad).toBe(LUMBAR_COMPENSATION_MAX_RAD);
  });
});
