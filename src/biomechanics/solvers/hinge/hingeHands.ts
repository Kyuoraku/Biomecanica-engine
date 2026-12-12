import { GRIP_HALF_WIDTH_HEIGHT_FRACTION, HANGING_REACH_RATIO } from "../../../constants/grips";
import type { Vec2 } from "../../kinematics/vector";
import type { BodyModel } from "../../model/bodyModel";

export function hingeHandTarget(model: BodyModel, shoulder: Vec2, shoulderHalfWidth: number): Vec2 {
  const reach = (model.lengths.arm + model.lengths.forearm) * HANGING_REACH_RATIO;
  const sideways = GRIP_HALF_WIDTH_HEIGHT_FRACTION.hinge * model.height - shoulderHalfWidth;
  const sagittalReach = Math.sqrt(Math.max(0, reach * reach - sideways * sideways));
  const forward = model.foot.midfoot - shoulder.x;
  if (Math.abs(forward) < sagittalReach) {
    return {
      x: model.foot.midfoot,
      y: shoulder.y - Math.sqrt(sagittalReach * sagittalReach - forward * forward),
    };
  }
  return { x: shoulder.x + Math.sign(forward) * sagittalReach, y: shoulder.y };
}
