import type { SagittalAngles } from "../../biomechanics/kinematics/forwardKinematics";
import type { Vec2 } from "../../biomechanics/kinematics/vector";
import type { BodyModel } from "../../biomechanics/model/bodyModel";
import type { GripMode } from "../../constants/grips";
import { BODY_SIDES, skeletonPose } from "../landmarks/skeletonPose";
import { SkeletonRig } from "../rig/SkeletonRig";

export type Actor = {
  rig: SkeletonRig;
  pose(angles: SagittalAngles, grip: GripMode, hands: Vec2 | null): void;
};

export function createActor(model: BodyModel): Actor {
  const rig = new SkeletonRig(model, BODY_SIDES);
  return {
    rig,
    pose(angles, grip, hands) {
      rig.update(skeletonPose(model, angles, grip, hands));
    },
  };
}
