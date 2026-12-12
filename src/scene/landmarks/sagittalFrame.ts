import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import type { FramePoint } from "../../constants/axialSkeleton";

export type SagittalFrame = {
  origin: Vec3;
  angle: number;
};

export function frameOffset(
  frame: SagittalFrame,
  forward: number,
  up: number,
  lateral: number,
): Vec3 {
  const cosine = Math.cos(frame.angle);
  const sine = Math.sin(frame.angle);
  return {
    x: frame.origin.x + forward * cosine + up * sine,
    y: frame.origin.y - forward * sine + up * cosine,
    z: frame.origin.z + lateral,
  };
}

export function framePoint(
  frame: SagittalFrame,
  [forward, up, lateral]: FramePoint,
  height: number,
  side = 1,
): Vec3 {
  return frameOffset(frame, forward * height, up * height, side * lateral * height);
}

export function frameForward(frame: SagittalFrame): Vec3 {
  return { x: Math.cos(frame.angle), y: -Math.sin(frame.angle), z: 0 };
}
