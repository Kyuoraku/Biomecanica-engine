import {
  SCAPULA_MEDIAL_DISTANCE_HEIGHT_FRACTION,
  SHOULDER_BEYOND_SCAPULA_HEIGHT_FRACTION,
} from "../../../constants/skeletonLayout";
import {
  BALANCE_BISECTION_ITERATIONS,
  FALLBACK_BISECTION_ITERATIONS,
} from "../../../constants/solver";
import {
  DEPTH_SHORTFALL_TOLERANCE_RAD,
  PELVIC_COMPENSATION_MAX_RAD,
  type SquatBar,
  TORSO_MAX_RAD,
  TORSO_MIN_RAD,
} from "../../../constants/squat";
import { forwardKinematics } from "../../kinematics/forwardKinematics";
import { solveArm } from "../../kinematics/solveArm";
import { bodyCenterOfMass, systemCenterOfMass } from "../../mass/centerOfMass";
import type { BodyModel } from "../../model/bodyModel";
import {
  type BisectionOutcome,
  bisectIncreasing,
  largestPassing,
  smallestPassing,
} from "../bisection";
import { pelvicCompensation } from "../pelvicCompensation";
import type { Pose, PoseSolver, SolverStatus } from "../poseSolver";
import { squatLegAngles } from "./legAngles";
import { squatBarPosition } from "./squatBar";

type Attempt = {
  pose: Omit<Pose, "depth" | "solverStatus" | "compensationRad" | "hipFlexionRad">;
  outcome: BisectionOutcome;
};

const STATUS: Record<BisectionOutcome, SolverStatus> = {
  found: "ok",
  aboveRange: "fallsBackward",
  belowRange: "fallsForward",
};

function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
}

export function createSquatSolver(bar: SquatBar): PoseSolver {
  function build(model: BodyModel, depthRad: number, freeDorsiflexion: number, load: number) {
    const legs = squatLegAngles(model, bar, depthRad, freeDorsiflexion);
    const shoulderHalf =
      (SCAPULA_MEDIAL_DISTANCE_HEIGHT_FRACTION + SHOULDER_BEYOND_SCAPULA_HEIGHT_FRACTION) *
      model.height;
    return (torsoRad: number): Attempt["pose"] => {
      const angles = { ...legs, torsoRad };
      const joints = forwardKinematics(model, angles);
      const barPosition = squatBarPosition(model, joints.shoulder, torsoRad, bar);
      const arm = solveArm(model, { ...joints.shoulder, z: shoulderHalf }, bar, barPosition);
      const body = bodyCenterOfMass(model, joints, { elbow: arm.elbow, hand: arm.wrist });
      return {
        joints,
        arms: { shoulder: arm.shoulder, elbow: arm.elbow, wrist: arm.wrist },
        angles: { ...angles, pelvicTiltRad: model.pelvicTiltRad },
        bar: barPosition,
        centerOfMass: systemCenterOfMass(body, { bodyWeightFraction: load, position: barPosition }),
      };
    };
  }

  function attempt(
    model: BodyModel,
    depthRad: number,
    freeDorsiflexion: number,
    load: number,
  ): Attempt {
    const poseAt = build(model, depthRad, freeDorsiflexion, load);
    const { thighRad } = squatLegAngles(model, bar, depthRad, freeDorsiflexion);
    const torsoCeiling = Math.min(
      TORSO_MAX_RAD,
      model.limits.hipFlexionRad + PELVIC_COMPENSATION_MAX_RAD - thighRad,
    );
    if (torsoCeiling <= TORSO_MIN_RAD) {
      return { pose: poseAt(TORSO_MIN_RAD), outcome: "aboveRange" };
    }
    const { value, outcome } = bisectIncreasing(
      (torsoRad) => poseAt(torsoRad).centerOfMass.x - model.foot.midfoot,
      TORSO_MIN_RAD,
      torsoCeiling,
      BALANCE_BISECTION_ITERATIONS,
    );
    return { pose: poseAt(value), outcome };
  }

  return {
    solve(model, input) {
      const load = Math.max(0, input.loadFraction);
      const requestedRad = clampUnit(input.progress) * input.range;
      const fallsBack = (result: Attempt) => result.outcome === "aboveRange";
      let reachedRad = requestedRad;
      let result = attempt(model, requestedRad, 0, load);
      if (fallsBack(result)) {
        if (!fallsBack(attempt(model, requestedRad, 1, load))) {
          const freeDorsiflexion = smallestPassing(
            (used) => !fallsBack(attempt(model, requestedRad, used, load)),
            0,
            1,
            FALLBACK_BISECTION_ITERATIONS,
          );
          result = attempt(model, requestedRad, freeDorsiflexion, load);
        } else {
          reachedRad = largestPassing(
            (depth) => !fallsBack(attempt(model, depth, 1, load)),
            0,
            requestedRad,
            FALLBACK_BISECTION_ITERATIONS,
          );
          result = attempt(model, reachedRad, 1, load);
        }
      }
      const { pose, outcome } = result;
      const hipFlexionRad = pose.angles.thighRad + pose.angles.torsoRad;
      const { compensationRad, pelvicTiltRad } = pelvicCompensation(
        hipFlexionRad,
        model.limits.hipFlexionRad,
        model.pelvicTiltRad,
      );
      return {
        ...pose,
        angles: { ...pose.angles, pelvicTiltRad },
        compensationRad,
        hipFlexionRad,
        depth: {
          requestedRad,
          reachedRad,
          limited: requestedRad - reachedRad > DEPTH_SHORTFALL_TOLERANCE_RAD,
        },
        solverStatus: STATUS[outcome],
      };
    },
  };
}
