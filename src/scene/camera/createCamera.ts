import { PerspectiveCamera } from "three";
import {
  CAMERA_FAR_M,
  CAMERA_FOV_DEG,
  CAMERA_NEAR_M,
  CAMERA_START_POSITION,
  CAMERA_TARGET,
} from "../../constants/scene";

export function createCamera(
  aspect: number,
  position: { x: number; y: number; z: number } = CAMERA_START_POSITION,
): PerspectiveCamera {
  const camera = new PerspectiveCamera(CAMERA_FOV_DEG, aspect, CAMERA_NEAR_M, CAMERA_FAR_M);
  camera.position.set(position.x, position.y, position.z);
  camera.lookAt(CAMERA_TARGET.x, CAMERA_TARGET.y, CAMERA_TARGET.z);
  return camera;
}
