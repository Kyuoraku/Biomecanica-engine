import { BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh } from "three";
import type { BodyModel } from "../../../biomechanics/model/bodyModel";
import {
  CLAVICLE_RADIUS_HEIGHT_FRACTION,
  SCAPULA_OUTLINE,
  SCAPULA_SPINE_RADIUS_HEIGHT_FRACTION,
  SCAPULA_THICKNESS_HEIGHT_FRACTION,
} from "../../../constants/axialSkeleton";
import { placeBetween } from "../../geometry/placeBetween";
import { scapulaLandmarks } from "../../landmarks/scapulaLandmarks";
import type { SkeletonPose } from "../../landmarks/skeletonPose";
import type { RigGeometries, RigMaterials, RigPart } from "./rigPart";

const VECTOR_SIZE = 3;

function fanIndices(count: number): number[] {
  return Array.from({ length: count - 2 }, (_, index) => [
    [0, index + 1, index + 2],
    [count, count + index + 2, count + index + 1],
  ]).flat(2);
}

function scapulaBlade(materials: RigMaterials): Mesh {
  const count = SCAPULA_OUTLINE.length;
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(count * 2 * VECTOR_SIZE), VECTOR_SIZE),
  );
  geometry.setIndex(fanIndices(count));
  const material = materials.bone.clone();
  material.side = DoubleSide;
  const mesh = new Mesh(geometry, material);
  mesh.name = "scapula";
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

export function createShoulderGirdlePart(
  model: BodyModel,
  sides: readonly number[],
  geometries: RigGeometries,
  materials: RigMaterials,
): RigPart {
  const thickness = SCAPULA_THICKNESS_HEIGHT_FRACTION * model.height;
  const object = new Group();
  object.name = "shoulderGirdle";
  const parts = sides.map((side) => {
    const blade = scapulaBlade(materials);
    const spine = new Mesh(geometries.shaft, materials.bone);
    const clavicle = new Mesh(geometries.shaft, materials.bone);
    spine.name = "scapularSpine";
    clavicle.name = "clavicle";
    for (const mesh of [blade, spine, clavicle]) {
      mesh.userData.side = side;
      object.add(mesh);
    }
    return { side, blade, spine, clavicle };
  });
  return {
    object,
    update(pose: SkeletonPose) {
      for (const { side, blade, spine, clavicle } of parts) {
        const landmarks = scapulaLandmarks(model, pose, side);
        const positions = blade.geometry.getAttribute("position") as BufferAttribute;
        landmarks.outline.forEach((point, index) => {
          positions.setXYZ(index, point.x, point.y, point.z);
          positions.setXYZ(index + landmarks.outline.length, point.x - thickness, point.y, point.z);
        });
        positions.needsUpdate = true;
        blade.geometry.computeVertexNormals();
        blade.geometry.computeBoundingSphere();
        placeBetween(
          spine,
          landmarks.spineRoot,
          landmarks.acromion,
          SCAPULA_SPINE_RADIUS_HEIGHT_FRACTION * model.height,
        );
        placeBetween(
          clavicle,
          landmarks.sternoclavicular,
          landmarks.acromion,
          CLAVICLE_RADIUS_HEIGHT_FRACTION * model.height,
        );
      }
    },
  };
}
