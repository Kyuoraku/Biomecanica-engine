import { CAMERA_START_POSITION } from "./scene";

export const CAMERA_VIEW_IDS = [
  "lateral",
  "frontal",
  "posterior",
  "superior",
  "threeQuarter",
] as const;

export type CameraViewId = (typeof CAMERA_VIEW_IDS)[number];

export const CAMERA_VIEW_POSITIONS: Record<CameraViewId, { x: number; y: number; z: number }> = {
  lateral: { x: 0, y: 1, z: 4.7 },
  frontal: { x: 4.4, y: 1, z: 0 },
  posterior: { x: -4.4, y: 1, z: 0 },
  superior: { x: 0.02, y: 5.4, z: 0.5 },
  threeQuarter: CAMERA_START_POSITION,
};

export const CAMERA_TRANSITION_MS = 600;

export const VIEW_ATTRIBUTE = "data-view";
