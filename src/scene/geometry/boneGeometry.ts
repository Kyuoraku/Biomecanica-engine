import { LatheGeometry, Vector2 } from "three";
import { BONE_PROFILE, BONE_RADIAL_SEGMENTS } from "../../constants/skeleton";

export function createBoneGeometry(): LatheGeometry {
  return new LatheGeometry(
    BONE_PROFILE.map(([radius, height]) => new Vector2(radius, height)),
    BONE_RADIAL_SEGMENTS,
  );
}
