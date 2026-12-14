import type { CameraViewId } from "./cameraViews";

export type LayoutAxis = "x" | "z";

export const LAYOUT_AXIS: Record<CameraViewId, LayoutAxis> = {
  lateral: "x",
  frontal: "z",
  posterior: "z",
  superior: "x",
  threeQuarter: "x",
};

export const LAYOUT_SCREEN_LEFT_SIGN: Record<CameraViewId, number> = {
  lateral: -1,
  frontal: 1,
  posterior: -1,
  superior: -1,
  threeQuarter: -1,
};

export const SIDE_BY_SIDE_HALF_SEPARATION_M: Record<LayoutAxis, number> = {
  x: 0.72,
  z: 0.5,
};

export const SIDE_BY_SIDE_LOADED_HALF_SEPARATION_M: Record<LayoutAxis, number> = {
  x: 0.72,
  z: 1.2,
};

export const OVERLAID_ACTOR_OPACITY = 0.4;

export const SIDE_BY_SIDE_MIN_FRAMED_ASPECT: Record<LayoutAxis, number> = {
  x: 1.1,
  z: 1.1,
};

export const SIDE_BY_SIDE_LOADED_MIN_FRAMED_ASPECT: Record<LayoutAxis, number> = {
  x: 1.1,
  z: 1.8,
};
