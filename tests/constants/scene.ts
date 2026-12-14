export const PRECISION_DIGITS = 9;

export const ALTERNATIVE_GRID_SIZES_M = [1, 2.5, 6] as const;

export const FAR_CAMERA_POSITION = { x: 40, y: 30, z: 40 } as const;

export const NEAR_CAMERA_POSITION = { x: 0.01, y: 0.9, z: 0.01 } as const;

export const VIEWPORTS = [
  { width: 1400, height: 1000 },
  { width: 390, height: 464 },
  { width: 768, height: 600 },
] as const;

export const INVALID_VIEWPORTS = [
  { width: 0, height: 600 },
  { width: 800, height: 0 },
  { width: Number.NaN, height: 600 },
] as const;

export const DRAG_DISTANCE_PX = 160;

export const DRAG_STEPS = 12;

export const WHEEL_DELTA_PX = 600;

export const SETTLE_MS = 600;

export const RESIZED_VIEWPORT = { width: 900, height: 700 } as const;

export const DISTANCE_TOLERANCE_M = 1e-6;

export const CELL_PRECISION_DIGITS = 6;

export const INTERACTION_TEST_TIMEOUT_MS = 120_000;

export const PAUSED_SCENE_PATH = "/?cam=threeQuarter&anim=0";
