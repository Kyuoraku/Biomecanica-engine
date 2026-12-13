import { Group, Mesh } from "three";
import type { BodyModel } from "../../../biomechanics/model/bodyModel";
import { SPINE_REGIONS } from "../../../constants/axialSkeleton";
import { placeBetween } from "../../geometry/placeBetween";
import type { SkeletonPose } from "../../landmarks/skeletonPose";
import { spineCurve } from "../../landmarks/spineCurve";
import type { RigGeometries, RigMaterials, RigPart } from "./rigPart";

export function createSpinePart(
  model: BodyModel,
  geometries: RigGeometries,
  materials: RigMaterials,
): RigPart {
  const object = new Group();
  object.name = "spine";
  const vertebrae = SPINE_REGIONS.flatMap((region) =>
    Array.from({ length: region.vertebrae }, () => {
      const mesh = new Mesh(geometries.shaft, materials.bone);
      mesh.name = `${region.name}Vertebra`;
      mesh.castShadow = true;
      object.add(mesh);
      return mesh;
    }),
  );
  return {
    object,
    update(pose: SkeletonPose) {
      spineCurve(model, pose).vertebrae.forEach((vertebra, index) => {
        const mesh = vertebrae[index];
        if (mesh) {
          placeBetween(mesh, vertebra.from, vertebra.to, vertebra.radius);
        }
      });
    },
  };
}
