import { Group, Mesh, TorusGeometry } from "three";
import type { BodyModel } from "../../../biomechanics/model/bodyModel";
import {
  RIB_COUNT,
  RIB_FORWARD_DROP_HEIGHT_FRACTION,
  RIB_FORWARD_TOP_HEIGHT_FRACTION,
  RIB_HALF_DEPTH_HEIGHT_FRACTION,
  RIB_HALF_WIDTH_HEIGHT_FRACTION,
  RIB_LOWEST_UP_HEIGHT_FRACTION,
  RIB_RING_SEGMENTS,
  RIB_SIZE_PERIOD,
  RIB_SIZE_PHASE,
  RIB_SPACING_HEIGHT_FRACTION,
  RIB_TILT_RAD,
  RIB_TUBE_RATIO,
  RIB_TUBE_SEGMENTS,
  STERNUM_BOTTOM,
  STERNUM_RADIUS_HEIGHT_FRACTION,
  STERNUM_TOP_BELOW_SHOULDER_HEIGHT_FRACTION,
  STERNUM_TOP_FORWARD_HEIGHT_FRACTION,
} from "../../../constants/axialSkeleton";
import { placeBetween } from "../../geometry/placeBetween";
import type { SkeletonPose } from "../../landmarks/skeletonPose";
import type { RigGeometries, RigMaterials, RigPart } from "./rigPart";

function ribSize(index: number): number {
  return (1 + Math.sin((Math.PI * (index + RIB_SIZE_PHASE)) / RIB_SIZE_PERIOD)) / 2;
}

export function createThoraxPart(
  model: BodyModel,
  geometries: RigGeometries,
  materials: RigMaterials,
): RigPart {
  const { height } = model;
  const object = new Group();
  object.name = "thorax";
  const ribGeometry = new TorusGeometry(1, RIB_TUBE_RATIO, RIB_TUBE_SEGMENTS, RIB_RING_SEGMENTS);
  for (let index = 0; index < RIB_COUNT; index += 1) {
    const rib = new Mesh(ribGeometry, materials.bone);
    const size = ribSize(index);
    rib.name = "rib";
    rib.rotation.set(Math.PI / 2, 0, -RIB_TILT_RAD, "ZXY");
    rib.position.set(
      (RIB_FORWARD_TOP_HEIGHT_FRACTION -
        (RIB_FORWARD_DROP_HEIGHT_FRACTION * index) / (RIB_COUNT - 1)) *
        height,
      (RIB_LOWEST_UP_HEIGHT_FRACTION + RIB_SPACING_HEIGHT_FRACTION * index) * height,
      0,
    );
    const depth = RIB_HALF_DEPTH_HEIGHT_FRACTION * height * size;
    rib.scale.set(depth, RIB_HALF_WIDTH_HEIGHT_FRACTION * height * size, depth);
    rib.castShadow = true;
    object.add(rib);
  }
  const sternum = new Mesh(geometries.shaft, materials.bone);
  const [bottomForward, bottomUp] = STERNUM_BOTTOM;
  sternum.name = "sternum";
  placeBetween(
    sternum,
    { x: bottomForward * height, y: bottomUp * height, z: 0 },
    {
      x: STERNUM_TOP_FORWARD_HEIGHT_FRACTION * height,
      y: model.lengths.torso - STERNUM_TOP_BELOW_SHOULDER_HEIGHT_FRACTION * height,
      z: 0,
    },
    STERNUM_RADIUS_HEIGHT_FRACTION * height,
  );
  object.add(sternum);
  return {
    object,
    update(pose: SkeletonPose) {
      const { origin, angle } = pose.torsoFrame;
      object.position.set(origin.x, origin.y, origin.z);
      object.rotation.set(0, 0, -angle);
    },
  };
}
