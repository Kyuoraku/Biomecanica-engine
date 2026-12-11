import { Matrix4, type Object3D, Vector3 } from "three";
import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import { AXIS_LATERAL, AXIS_LATERAL_FALLBACK, MIN_FRAME_LENGTH } from "../../constants/sceneAxes";

function toVector(point: Vec3): Vector3 {
  return new Vector3(point.x, point.y, point.z);
}

function lateralAxis(along: Vector3): Vector3 {
  for (const hint of [AXIS_LATERAL, AXIS_LATERAL_FALLBACK]) {
    const candidate = toVector(hint);
    candidate.addScaledVector(along, -candidate.dot(along));
    if (candidate.length() > MIN_FRAME_LENGTH) {
      return candidate.normalize();
    }
  }
  return toVector(AXIS_LATERAL);
}

export function orientSegment(object: Object3D, from: Vec3, to: Vec3, restLength: number): void {
  const start = toVector(from);
  const direction = toVector(to).sub(start);
  const length = direction.length();
  object.position.copy(start);
  object.scale.set(1, restLength > 0 ? length / restLength : 0, 1);
  if (length <= MIN_FRAME_LENGTH) {
    object.quaternion.identity();
    return;
  }
  const along = direction.divideScalar(length);
  const lateral = lateralAxis(along);
  const posterior = new Vector3().crossVectors(along, lateral);
  object.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(posterior, along, lateral));
}
