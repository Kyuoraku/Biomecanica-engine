import type { Vec3 } from "../../biomechanics/kinematics/vector3";

export type QuadraticCurve = readonly [start: Vec3, control: Vec3, end: Vec3];

export function curvePoint([start, control, end]: QuadraticCurve, t: number): Vec3 {
  const rest = 1 - t;
  const weights = [rest * rest, 2 * rest * t, t * t] as const;
  return {
    x: weights[0] * start.x + weights[1] * control.x + weights[2] * end.x,
    y: weights[0] * start.y + weights[1] * control.y + weights[2] * end.y,
    z: weights[0] * start.z + weights[1] * control.z + weights[2] * end.z,
  };
}
