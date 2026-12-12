import { type BufferGeometry, type Material, Mesh } from "three";
import type { EllipsoidPart, FramePoint, RodPart } from "../../../constants/axialSkeleton";
import { placeBetween } from "../../geometry/placeBetween";

function localPoint([forward, up, lateral]: FramePoint, height: number, side: number) {
  return { x: forward * height, y: up * height, z: side * lateral * height };
}

export function ellipsoidMesh(
  part: EllipsoidPart,
  height: number,
  side: number,
  geometry: BufferGeometry,
  material: Material,
): Mesh {
  const mesh = new Mesh(geometry, material);
  const center = localPoint(part.center, height, side);
  const [forward, up, lateral] = part.radii;
  mesh.name = part.name;
  mesh.position.set(center.x, center.y, center.z);
  mesh.scale.set(forward * height, up * height, lateral * height);
  mesh.rotation.set(0, part.yawPerSide * side, part.roll);
  mesh.castShadow = true;
  return mesh;
}

export function rodMesh(
  part: RodPart,
  height: number,
  side: number,
  geometry: BufferGeometry,
  material: Material,
): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.name = part.name;
  placeBetween(
    mesh,
    localPoint(part.from, height, side),
    localPoint(part.to, height, side),
    part.radius * height,
  );
  mesh.castShadow = true;
  return mesh;
}

export function sphereMesh(
  name: string,
  center: FramePoint,
  radius: number,
  height: number,
  side: number,
  geometry: BufferGeometry,
  material: Material,
): Mesh {
  const mesh = new Mesh(geometry, material);
  const position = localPoint(center, height, side);
  mesh.name = name;
  mesh.position.set(position.x, position.y, position.z);
  mesh.scale.setScalar(radius * height);
  mesh.castShadow = true;
  return mesh;
}
