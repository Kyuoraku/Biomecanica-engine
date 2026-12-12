import {
  HINGE_SHIN_MAX_RAD,
  HINGE_THIGH_MAX_RAD,
  HINGE_THIGH_MIN_RAD,
  LUMBAR_COMPENSATION_MAX_RAD,
} from "../../../constants/hinge";
import {
  SCAPULA_MEDIAL_DISTANCE_HEIGHT_FRACTION,
  SHOULDER_BEYOND_SCAPULA_HEIGHT_FRACTION,
} from "../../../constants/skeletonLayout";
import { BALANCE_BISECTION_ITERATIONS } from "../../../constants/solver";
import { forwardKinematics } from "../../kinematics/forwardKinematics";
import { solveArm } from "../../kinematics/solveArm";
import { bodyCenterOfMass, systemCenterOfMass } from "../../mass/centerOfMass";
import type { BodyModel } from "../../model/bodyModel";
import { type BisectionOutcome, bisectIncreasing } from "../bisection";
import { pelvicCompensation } from "../pelvicCompensation";
import type { Pose, PoseSolver, SolverStatus } from "../poseSolver";
import { hingeHandTarget } from "./hingeHands";

const STATUS: Record<BisectionOutcome, SolverStatus> = {
  found: "ok",
  aboveRange: "fallsForward",
  belowRange: "fallsBackward",
};

function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
}

function poseBuilder(model: BodyModel, progress: number, torsoRad: number, load: number) {
  const shoulderHalf =
    (SCAPULA_MEDIAL_DISTANCE_HEIGHT_FRACTION + SHOULDER_BEYOND_SCAPULA_HEIGHT_FRACTION) *
    model.height;
  const shinRad = HINGE_SHIN_MAX_RAD * progress;
  return (thighRad: number) => {
    const angles = { shinRad, thighRad, torsoRad };
    const joints = forwardKinematics(model, angles);
    const hands = hingeHandTarget(model, joints.shoulder, shoulderHalf);
    const arm = solveArm(model, { ...joints.shoulder, z: shoulderHalf }, "hinge", hands);
    const body = bodyCenterOfMass(model, joints, { elbow: arm.elbow, hand: arm.wrist });
    const bar = load > 0 ? { x: arm.wrist.x, y: arm.wrist.y } : null;
    return {
      joints,
      arms: { shoulder: arm.shoulder, elbow: arm.elbow, wrist: arm.wrist },
      angles,
      bar,
      centerOfMass: systemCenterOfMass(body, bar && { bodyWeightFraction: load, position: bar }),
    };
  };
}

export function createHingeSolver(): PoseSolver {
  return {
    solve(model, input): Pose {
      const progress = clampUnit(input.progress);
      const torsoRad = progress * input.range;
      const load = Math.max(0, input.loadFraction);
      const poseAt = poseBuilder(model, progress, torsoRad, load);
      const { value, outcome } = bisectIncreasing(
        (thighRad) => model.foot.midfoot - poseAt(thighRad).centerOfMass.x,
        HINGE_THIGH_MIN_RAD,
        HINGE_THIGH_MAX_RAD,
        BALANCE_BISECTION_ITERATIONS,
      );
      const pose = poseAt(value);
      const hipFlexionRad = pose.angles.thighRad + pose.angles.torsoRad;
      const { compensationRad, pelvicTiltRad } = pelvicCompensation(
        hipFlexionRad,
        model.limits.hamstringLimitRad,
        model.pelvicTiltRad,
        LUMBAR_COMPENSATION_MAX_RAD,
      );
      return {
        ...pose,
        angles: { ...pose.angles, pelvicTiltRad },
        compensationRad,
        hipFlexionRad,
        depth: { requestedRad: torsoRad, reachedRad: torsoRad, limited: false },
        solverStatus: STATUS[outcome],
      };
    },
  };
}
