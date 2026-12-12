import { MOMENT_ARM_RATIO_MIN_KNEE_ARM_M } from "../../constants/readouts";
import type { BodyModel } from "../model/bodyModel";
import type { Pose } from "../solvers/poseSolver";

export type MomentArms = {
  hip: number;
  knee: number;
  hipToKneeRatio: number | null;
};

export function momentArms(pose: Pose, model: BodyModel): MomentArms {
  const hip = Math.abs(pose.joints.hip.x - model.foot.midfoot);
  const knee = Math.abs(pose.joints.knee.x - model.foot.midfoot);
  return {
    hip,
    knee,
    hipToKneeRatio: knee < MOMENT_ARM_RATIO_MIN_KNEE_ARM_M ? null : hip / knee,
  };
}
