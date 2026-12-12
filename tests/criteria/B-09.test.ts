import { describe, expect, it } from "vitest";
import type { ExerciseDefinition } from "../../src/biomechanics/exercise/exerciseDefinition";
import type { BodyModel } from "../../src/biomechanics/model/bodyModel";
import { buildModel } from "../../src/biomechanics/model/buildModel";
import { bottomSummary } from "../../src/biomechanics/readouts/bottomSummary";
import { momentArms } from "../../src/biomechanics/readouts/momentArms";
import { sagittalReadouts } from "../../src/biomechanics/readouts/sagittalReadouts";
import { createHingeSolver } from "../../src/biomechanics/solvers/hinge/hingeSolver";
import type { Pose } from "../../src/biomechanics/solvers/poseSolver";
import { createSquatSolver } from "../../src/biomechanics/solvers/squat/squatSolver";
import { createPelvicTiltSolver } from "../../src/biomechanics/solvers/standing/pelvicTiltSolver";
import { activeWarnings } from "../../src/biomechanics/warnings/activeWarnings";
import { PRESET_IDS, PRESETS } from "../../src/constants/presets";
import { SQUAT_BARS, type SquatBar } from "../../src/constants/squat";
import {
  FRONT_BAR_ROLL_TORSO_RAD,
  GOOD_MORNING_TORSO_RAD,
  type WarningId,
} from "../../src/constants/warnings";
import {
  BEHIND_MIDFOOT_SHIFT_M,
  DISTANCE_PRECISION_DIGITS,
  HINGE_BOTTOM,
  HINGE_SHALLOW,
  JUST_ABOVE_RAD,
  PROGRESS_SAMPLES,
  SQUAT_BOTTOM,
  SQUAT_TOP,
  STANDING_TOP,
} from "../constants/readouts";

const squat = (bar: SquatBar): ExerciseDefinition => ({ pattern: "squat", bar });
const hinge: ExerciseDefinition = { pattern: "hinge", bar: null };
const standing: ExerciseDefinition = { pattern: "standing", bar: null };

function squatBottom(id: keyof typeof PRESETS, bar: SquatBar) {
  const model = buildModel(PRESETS[id]);
  return { model, pose: createSquatSolver(bar).solve(model, SQUAT_BOTTOM) };
}

function withTorso(pose: Pose, torsoRad: number): Pose {
  return { ...pose, angles: { ...pose.angles, torsoRad } };
}

function warnings(pose: Pose, model: BodyModel, exercise: ExerciseDefinition): WarningId[] {
  return activeWarnings(pose, model, exercise);
}

describe("B-09 Lecturas y advertencias", () => {
  it("[B-09.1][feliz] los brazos de momento son la distancia horizontal de cadera y rodilla a la vertical del mediopié", () => {
    for (const id of PRESET_IDS) {
      for (const bar of SQUAT_BARS) {
        const model = buildModel(PRESETS[id]);
        for (const progress of PROGRESS_SAMPLES) {
          const pose = createSquatSolver(bar).solve(model, { ...SQUAT_BOTTOM, progress });
          const arms = sagittalReadouts(pose, model).momentArms;
          expect(arms.hip).toBeCloseTo(
            Math.abs(pose.joints.hip.x - model.foot.midfoot),
            DISTANCE_PRECISION_DIGITS,
          );
          expect(arms.knee).toBeCloseTo(
            Math.abs(pose.joints.knee.x - model.foot.midfoot),
            DISTANCE_PRECISION_DIGITS,
          );
        }
      }
    }
    const { model, pose } = squatBottom("average", "highBar");
    const arms = momentArms(pose, model);
    expect(arms.hipToKneeRatio).toBeCloseTo(arms.hip / arms.knee, DISTANCE_PRECISION_DIGITS);
  });

  it("[B-09.1][triste] una articulación detrás del mediopié no da brazo negativo y sin brazo de rodilla no hay ratio", () => {
    const { model, pose } = squatBottom("average", "highBar");
    const behind: Pose = {
      ...pose,
      joints: {
        ...pose.joints,
        hip: { ...pose.joints.hip, x: model.foot.midfoot - BEHIND_MIDFOOT_SHIFT_M },
      },
    };
    expect(momentArms(behind, model).hip).toBeCloseTo(
      BEHIND_MIDFOOT_SHIFT_M,
      DISTANCE_PRECISION_DIGITS,
    );
    const kneeOnLine: Pose = {
      ...pose,
      joints: { ...pose.joints, knee: { ...pose.joints.knee, x: model.foot.midfoot } },
    };
    expect(momentArms(kneeOnLine, model).knee).toBe(0);
    expect(momentArms(kneeOnLine, model).hipToKneeRatio).toBeNull();
  });

  it("[B-09.2][feliz] cada advertencia aparece cuando se cumple su condición", () => {
    const lowBarLongFemur = squatBottom("longFemur", "lowBar");
    expect(warnings(lowBarLongFemur.pose, lowBarLongFemur.model, squat("lowBar"))).toEqual(
      expect.arrayContaining(["squatPelvicCompensation", "goodMorning"]),
    );
    const stiff = squatBottom("stiffAnkle", "frontBar");
    expect(warnings(stiff.pose, stiff.model, squat("frontBar"))).toContain("ankleLimitsKnee");
    expect(
      warnings(
        withTorso(stiff.pose, FRONT_BAR_ROLL_TORSO_RAD + JUST_ABOVE_RAD),
        stiff.model,
        squat("frontBar"),
      ),
    ).toContain("frontBarRolls");
    const model = buildModel(PRESETS.average);
    const hinged = createHingeSolver().solve(model, HINGE_BOTTOM);
    expect(warnings(hinged, model, hinge)).toContain("hamstringLimit");
    expect(warnings({ ...hinged, solverStatus: "fallsForward" }, model, hinge)).toContain(
      "noBalance",
    );
  });

  it("[B-09.2][triste] ninguna advertencia aparece si no se cumple su condición", () => {
    for (const id of PRESET_IDS) {
      const model = buildModel(PRESETS[id]);
      for (const bar of SQUAT_BARS) {
        expect(warnings(createSquatSolver(bar).solve(model, SQUAT_TOP), model, squat(bar))).toEqual(
          [],
        );
      }
      expect(warnings(createHingeSolver().solve(model, HINGE_SHALLOW), model, hinge)).toEqual([]);
      expect(
        warnings(createPelvicTiltSolver().solve(model, STANDING_TOP), model, standing),
      ).toEqual([]);
    }
    const average = squatBottom("average", "highBar");
    expect(warnings(average.pose, average.model, squat("highBar"))).not.toContain(
      "ankleLimitsKnee",
    );
    expect(
      warnings(withTorso(average.pose, GOOD_MORNING_TORSO_RAD), average.model, squat("highBar")),
    ).not.toContain("goodMorning");
    expect(
      warnings(
        withTorso(average.pose, GOOD_MORNING_TORSO_RAD + JUST_ABOVE_RAD),
        average.model,
        squat("frontBar"),
      ),
    ).not.toContain("goodMorning");
    expect(
      warnings(withTorso(average.pose, FRONT_BAR_ROLL_TORSO_RAD), average.model, squat("frontBar")),
    ).not.toContain("frontBarRolls");
    expect(warnings(average.pose, average.model, hinge)).not.toContain("squatPelvicCompensation");
    const model = buildModel(PRESETS.average);
    const hinged = createHingeSolver().solve(model, HINGE_BOTTOM);
    expect(warnings(hinged, model, squat("highBar"))).not.toContain("hamstringLimit");
  });

  it("[B-09.3][feliz] el resumen del punto más bajo compara inclinación y brazo de momento de los dos modelos", () => {
    for (const bar of SQUAT_BARS) {
      const a = squatBottom("shortFemur", bar);
      const b = squatBottom("longFemur", bar);
      const summary = bottomSummary(a, b);
      expect(summary.moreInclined).toBe("b");
      expect(summary.torsoDifferenceRad).toBeCloseTo(
        b.pose.angles.torsoRad - a.pose.angles.torsoRad,
        DISTANCE_PRECISION_DIGITS,
      );
      expect(summary.hipMomentArmDifference).toBeGreaterThan(0);
      expect(bottomSummary(b, a).moreInclined).toBe("a");
    }
  });

  it("[B-09.3][triste] dos modelos iguales no dan diferencia ni un modelo más inclinado", () => {
    const a = squatBottom("average", "highBar");
    const b = squatBottom("average", "highBar");
    const summary = bottomSummary(a, b);
    expect(summary.moreInclined).toBeNull();
    expect(summary.torsoDifferenceRad).toBe(0);
    expect(summary.hipMomentArmDifference).toBe(0);
  });
});
