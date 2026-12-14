import { type Camera, Vector3 } from "three";
import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import type { SceneLabel } from "./sceneLabels";

export type ActorLabel = SceneLabel & { actor: number };

export type ProjectedLabel = ActorLabel & { x: number; y: number; visible: boolean };

export type ScreenPoint = { x: number; y: number; visible: boolean };

export function projectPoint(
  point: Vec3,
  camera: Camera,
  width: number,
  height: number,
): ScreenPoint {
  const projected = new Vector3(point.x, point.y, point.z).project(camera);
  const inside =
    Math.abs(projected.x) <= 1 && Math.abs(projected.y) <= 1 && Math.abs(projected.z) <= 1;
  return {
    x: ((projected.x + 1) / 2) * width,
    y: ((1 - projected.y) / 2) * height,
    visible: inside,
  };
}

export function projectLabels(
  labels: readonly ActorLabel[],
  camera: Camera,
  width: number,
  height: number,
): ProjectedLabel[] {
  return labels.map((label) => ({
    ...label,
    ...projectPoint(label.anchor, camera, width, height),
  }));
}
