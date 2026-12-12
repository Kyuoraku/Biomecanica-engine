import { SUMMARY_EQUAL_TORSO_TOLERANCE_RAD } from "../../constants/readouts";
import type { BodyModel } from "../model/bodyModel";
import type { Pose } from "../solvers/poseSolver";
import { momentArms } from "./momentArms";

export type ActorSide = "a" | "b";

export type BottomActor = { pose: Pose; model: BodyModel };

export type BottomSummary = {
  torsoDifferenceRad: number;
  hipMomentArmDifference: number;
  moreInclined: ActorSide | null;
};

export function bottomSummary(a: BottomActor, b: BottomActor): BottomSummary {
  const torsoDifferenceRad = b.pose.angles.torsoRad - a.pose.angles.torsoRad;
  const hipMomentArmDifference = momentArms(b.pose, b.model).hip - momentArms(a.pose, a.model).hip;
  const moreInclined =
    Math.abs(torsoDifferenceRad) < SUMMARY_EQUAL_TORSO_TOLERANCE_RAD
      ? null
      : torsoDifferenceRad > 0
        ? "b"
        : "a";
  return { torsoDifferenceRad, hipMomentArmDifference, moreInclined };
}
