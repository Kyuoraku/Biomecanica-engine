import { type Object3D, Vector3 } from "three";
import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import { AXIS_ALONG_BONE } from "../../constants/sceneAxes";

const UP = new Vector3(AXIS_ALONG_BONE.x, AXIS_ALONG_BONE.y, AXIS_ALONG_BONE.z);

export function placeBetween(object: Object3D, from: Vec3, to: Vec3, radius: number): void {
  const start = new Vector3(from.x, from.y, from.z);
  const direction = new Vector3(to.x, to.y, to.z).sub(start);
  const length = direction.length();
  object.position.copy(start);
  if (length > 0) {
    object.quaternion.setFromUnitVectors(UP, direction.divideScalar(length));
  }
  object.scale.set(radius, length, radius);
}
