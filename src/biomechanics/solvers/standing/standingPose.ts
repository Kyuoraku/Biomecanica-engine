import { BALANCE_BISECTION_ITERATIONS } from "../../../constants/solver";
import { STANDING_SHIN_MAX_RAD, STANDING_SHIN_MIN_RAD } from "../../../constants/standing";
import { forwardKinematics } from "../../kinematics/forwardKinematics";
import { solveArm } from "../../kinematics/solveArm";
import { bodyCenterOfMass } from "../../mass/centerOfMass";
import type { BodyModel } from "../../model/bodyModel";
import { type BisectionOutcome, bisectIncreasing } from "../bisection";
import { shoulderHalfWidth } from "../neutralScapula";
import type { Pose, ScapulaState, SolverStatus } from "../poseSolver";

const STATUS: Record<BisectionOutcome, SolverStatus> = {
  found: "ok",
  aboveRange: "fallsBackward",
  belowRange: "fallsForward",
};

export function standingPose(model: BodyModel, scapula: ScapulaState, pelvicTiltRad: number): Pose {
  const poseAt = (shinRad: number) => {
    const angles = { shinRad, thighRad: 0, torsoRad: 0 };
    const base = forwardKinematics(model, angles);
    const joints = {
      ...base,
      shoulder: { x: base.shoulder.x, y: base.shoulder.y + scapula.vertical },
    };
    const arm = solveArm(
      model,
      { ...joints.shoulder, z: shoulderHalfWidth(model, scapula) },
      "hanging",
      null,
    );
    return {
      joints,
      arms: { shoulder: arm.shoulder, elbow: arm.elbow, wrist: arm.wrist },
      angles: { ...angles, pelvicTiltRad },
      centerOfMass: bodyCenterOfMass(model, joints, { elbow: arm.elbow, hand: arm.wrist }),
    };
  };
  const { value, outcome } = bisectIncreasing(
    (shinRad) => poseAt(shinRad).centerOfMass.x - model.foot.midfoot,
    STANDING_SHIN_MIN_RAD,
    STANDING_SHIN_MAX_RAD,
    BALANCE_BISECTION_ITERATIONS,
  );
  return {
    ...poseAt(value),
    scapula,
    bar: null,
    compensationRad: 0,
    hipFlexionRad: 0,
    depth: { requestedRad: 0, reachedRad: 0, limited: false },
    solverStatus: STATUS[outcome],
  };
}
