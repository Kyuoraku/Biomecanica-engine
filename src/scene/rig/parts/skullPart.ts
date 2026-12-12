import { Group } from "three";
import type { BodyModel } from "../../../biomechanics/model/bodyModel";
import { SKULL_PARTS } from "../../../constants/axialSkeleton";
import type { SkeletonPose } from "../../landmarks/skeletonPose";
import { ellipsoidMesh } from "./frameMeshes";
import type { RigGeometries, RigMaterials, RigPart } from "./rigPart";

export function createSkullPart(
  model: BodyModel,
  geometries: RigGeometries,
  materials: RigMaterials,
): RigPart {
  const object = new Group();
  object.name = "skull";
  for (const part of SKULL_PARTS) {
    object.add(ellipsoidMesh(part, model.height, 1, geometries.knob, materials.bone));
  }
  return {
    object,
    update(pose: SkeletonPose) {
      object.position.set(pose.headCenter.x, pose.headCenter.y, pose.headCenter.z);
      object.rotation.set(0, 0, -pose.headTiltRad);
    },
  };
}
