import type { BufferGeometry, Material, Object3D } from "three";
import type { SkeletonPose } from "../../landmarks/skeletonPose";

export type RigMaterials = {
  bone: Material;
  blade: Material;
  landmark: Material;
};

export type RigGeometries = {
  shaft: BufferGeometry;
  knob: BufferGeometry;
};

export interface RigPart {
  readonly object: Object3D;
  update(pose: SkeletonPose): void;
}
