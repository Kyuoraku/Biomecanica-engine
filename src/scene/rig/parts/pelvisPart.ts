import { Group } from "three";
import type { BodyModel } from "../../../biomechanics/model/bodyModel";
import {
  ASIS_POINT,
  ASIS_RADIUS_HEIGHT_FRACTION,
  PELVIS_ACETABULUM,
  PELVIS_ILIUM,
  PELVIS_RAMI,
  PELVIS_SACRUM,
  PSIS_POINT,
  PSIS_RADIUS_HEIGHT_FRACTION,
} from "../../../constants/axialSkeleton";
import type { SkeletonPose } from "../../landmarks/skeletonPose";
import { ellipsoidMesh, rodMesh, sphereMesh } from "./frameMeshes";
import type { RigGeometries, RigMaterials, RigPart } from "./rigPart";

export function createPelvisPart(
  model: BodyModel,
  sides: readonly number[],
  geometries: RigGeometries,
  materials: RigMaterials,
): RigPart {
  const { height } = model;
  const object = new Group();
  object.name = "pelvis";
  object.add(ellipsoidMesh(PELVIS_SACRUM, height, 1, geometries.knob, materials.bone));
  for (const side of sides) {
    object.add(
      ellipsoidMesh(PELVIS_ILIUM, height, side, geometries.knob, materials.bone),
      ellipsoidMesh(PELVIS_ACETABULUM, height, side, geometries.knob, materials.bone),
      ...PELVIS_RAMI.map((rod) => rodMesh(rod, height, side, geometries.shaft, materials.bone)),
      sphereMesh(
        "asis",
        ASIS_POINT,
        ASIS_RADIUS_HEIGHT_FRACTION,
        height,
        side,
        geometries.knob,
        materials.landmark,
      ),
      sphereMesh(
        "psis",
        PSIS_POINT,
        PSIS_RADIUS_HEIGHT_FRACTION,
        height,
        side,
        geometries.knob,
        materials.landmark,
      ),
    );
  }
  return {
    object,
    update(pose: SkeletonPose) {
      const { origin, angle } = pose.pelvisFrame;
      object.position.set(origin.x, origin.y, origin.z);
      object.rotation.set(0, 0, -angle);
    },
  };
}
