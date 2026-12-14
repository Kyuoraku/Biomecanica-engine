import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import {
  LAYOUT_AXIS,
  LAYOUT_SCREEN_LEFT_SIGN,
  SIDE_BY_SIDE_HALF_SEPARATION_M,
  SIDE_BY_SIDE_LOADED_HALF_SEPARATION_M,
} from "../../constants/actorLayout";
import type { CameraViewId } from "../../constants/cameraViews";

export function actorOffsets(
  midfeet: readonly number[],
  view: CameraViewId,
  sideBySide: boolean,
  loaded = false,
): Vec3[] {
  const axis = LAYOUT_AXIS[view];
  const separate = sideBySide && midfeet.length > 1;
  const separation = (
    loaded ? SIDE_BY_SIDE_LOADED_HALF_SEPARATION_M : SIDE_BY_SIDE_HALF_SEPARATION_M
  )[axis];
  return midfeet.map((midfoot, index) => {
    const shift = separate
      ? (index === 0 ? 1 : -1) * LAYOUT_SCREEN_LEFT_SIGN[view] * separation
      : 0;
    return {
      x: -midfoot + (axis === "x" ? shift : 0),
      y: 0,
      z: axis === "z" ? shift : 0,
    };
  });
}
