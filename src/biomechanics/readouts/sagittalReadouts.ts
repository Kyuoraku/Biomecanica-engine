import type { BodyModel } from "../model/bodyModel";
import type { Pose } from "../solvers/poseSolver";
import { type MomentArms, momentArms } from "./momentArms";

export type SagittalReadouts = {
  torsoInclinationRad: number;
  kneeFlexionRad: number;
  hipFlexionRad: number;
  dorsiflexionUsedRad: number;
  dorsiflexionMaxRad: number;
  momentArms: MomentArms;
  belowParallel: boolean;
  depthLimited: boolean;
};

export function sagittalReadouts(pose: Pose, model: BodyModel): SagittalReadouts {
  const { shinRad, thighRad, torsoRad } = pose.angles;
  return {
    torsoInclinationRad: torsoRad,
    kneeFlexionRad: shinRad + thighRad,
    hipFlexionRad: pose.hipFlexionRad,
    dorsiflexionUsedRad: shinRad,
    dorsiflexionMaxRad: model.limits.ankleDorsiflexionRad,
    momentArms: momentArms(pose, model),
    belowParallel: pose.joints.hip.y < pose.joints.knee.y,
    depthLimited: pose.depth.limited,
  };
}
