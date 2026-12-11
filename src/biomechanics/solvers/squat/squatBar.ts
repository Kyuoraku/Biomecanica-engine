import {
  BAR_ALONG_TORSO_HEIGHT_FRACTION,
  BAR_BEHIND_TORSO_HEIGHT_FRACTION,
  type SquatBar,
} from "../../../constants/squat";
import type { Vec2 } from "../../kinematics/vector";
import type { BodyModel } from "../../model/bodyModel";

export function squatBarPosition(
  model: BodyModel,
  shoulder: Vec2,
  torsoRad: number,
  bar: SquatBar,
): Vec2 {
  const along = BAR_ALONG_TORSO_HEIGHT_FRACTION[bar] * model.height;
  const behind = BAR_BEHIND_TORSO_HEIGHT_FRACTION[bar] * model.height;
  const up = { x: Math.sin(torsoRad), y: Math.cos(torsoRad) };
  const back = { x: -Math.cos(torsoRad), y: Math.sin(torsoRad) };
  return {
    x: shoulder.x + up.x * along + back.x * behind,
    y: shoulder.y + up.y * along + back.y * behind,
  };
}
