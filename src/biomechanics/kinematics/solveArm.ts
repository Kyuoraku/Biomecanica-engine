import {
  ELBOW_POLES,
  GRIP_HALF_WIDTH_HEIGHT_FRACTION,
  type GripMode,
  HANGING_HAND_OUTWARD_HEIGHT_FRACTION,
  HANGING_REACH_RATIO,
} from "../../constants/grips";
import type { BodyModel } from "../model/bodyModel";
import { twoBoneIk } from "./twoBoneIk";
import type { Vec2 } from "./vector";
import type { Vec3 } from "./vector3";

export type ArmPose = {
  shoulder: Vec3;
  elbow: Vec3;
  wrist: Vec3;
  target: Vec3;
  reached: boolean;
};

export function gripTarget(
  model: BodyModel,
  shoulder: Vec3,
  mode: GripMode,
  hands: Vec2 | null,
): Vec3 {
  if (mode === "hanging" || hands === null) {
    const armLength = model.lengths.arm + model.lengths.forearm;
    return {
      x: shoulder.x,
      y: shoulder.y - armLength * HANGING_REACH_RATIO,
      z: shoulder.z + HANGING_HAND_OUTWARD_HEIGHT_FRACTION * model.height,
    };
  }
  return { x: hands.x, y: hands.y, z: GRIP_HALF_WIDTH_HEIGHT_FRACTION[mode] * model.height };
}

export function solveArm(
  model: BodyModel,
  shoulder: Vec3,
  mode: GripMode,
  hands: Vec2 | null,
): ArmPose {
  const target = gripTarget(model, shoulder, mode, hands);
  const { middle, end, reached } = twoBoneIk({
    root: shoulder,
    target,
    upperLength: model.lengths.arm,
    lowerLength: model.lengths.forearm,
    pole: ELBOW_POLES[mode],
  });
  return { shoulder, elbow: middle, wrist: end, target, reached };
}
