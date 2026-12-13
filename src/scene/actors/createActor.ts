import type { BodyModel } from "../../biomechanics/model/bodyModel";
import type { Pose } from "../../biomechanics/solvers/poseSolver";
import type { GripMode } from "../../constants/grips";
import { BODY_SIDES, skeletonPose } from "../landmarks/skeletonPose";
import { SkeletonRig } from "../rig/SkeletonRig";

export type Actor = {
  rig: SkeletonRig;
  pose(pose: Pose, grip: GripMode): void;
};

export function createActor(model: BodyModel, color: number): Actor {
  const rig = new SkeletonRig(model, BODY_SIDES, color);
  return {
    rig,
    pose(pose, grip) {
      rig.update(
        skeletonPose(model, pose.angles, grip, pose.bar, {
          pelvicTiltRad: pose.angles.pelvicTiltRad,
          scapula: pose.scapula,
        }),
      );
    },
  };
}
