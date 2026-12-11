import { type BufferGeometry, Group, type Material, Mesh } from "three";
import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import type { BonePart, BonePoint, BoneShape } from "../../constants/boneShapes";
import { placeBetween } from "./placeBetween";

export type BoneGeometries = {
  shaft: BufferGeometry;
  knob: BufferGeometry;
};

export type BoneDimensions = {
  length: number;
  height: number;
  side: number;
};

export function boneLocalPoint(
  [along, anterior, lateral]: BonePoint,
  { length, height, side }: BoneDimensions,
): Vec3 {
  return { x: -anterior * height, y: along * length, z: side * lateral * height };
}

function buildPart(
  part: BonePart,
  dimensions: BoneDimensions,
  geometries: BoneGeometries,
  material: Material,
): Mesh {
  const { height } = dimensions;
  if (part.kind === "shaft") {
    const mesh = new Mesh(geometries.shaft, material);
    placeBetween(
      mesh,
      boneLocalPoint(part.from, dimensions),
      boneLocalPoint(part.to, dimensions),
      part.radius * height,
    );
    return mesh;
  }
  const mesh = new Mesh(geometries.knob, material);
  const center = boneLocalPoint(part.center, dimensions);
  const [anterior, along, lateral] = part.radii;
  mesh.position.set(center.x, center.y, center.z);
  mesh.scale.set(anterior * height, along * height, lateral * height);
  return mesh;
}

export function buildBone(
  shape: BoneShape,
  dimensions: BoneDimensions,
  geometries: BoneGeometries,
  material: Material,
): Group {
  const group = new Group();
  for (const part of shape) {
    const mesh = buildPart(part, dimensions, geometries, material);
    mesh.name = part.name;
    mesh.castShadow = true;
    group.add(mesh);
  }
  return group;
}
