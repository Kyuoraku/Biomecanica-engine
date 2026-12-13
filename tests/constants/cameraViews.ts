export const POSITION_PRECISION_DIGITS = 9;

export const HALF_TRANSITION_FRACTION = 0.5;

export const PAST_TRANSITION_FACTOR = 2;

export const MANUAL_CAMERA_POSITION = { x: 1.2, y: 2.4, z: -3.1 } as const;

export const EXPECTED_DEFAULT_VIEWS = {
  squatHigh: "lateral",
  squatLow: "lateral",
  squatFront: "lateral",
  pelvicTilt: "threeQuarter",
  scapulaRetraction: "posterior",
  scapulaElevation: "posterior",
} as const;

export const VIEW_BUTTON_ATTRIBUTE = "data-view-button";

export const VIEW_BUTTONS_PATH = "/?ex=squatHigh&t=1&b=longFemur";

export const PAUSED_VIEW_BUTTONS_PATH = "/?ex=squatHigh&t=1&b=longFemur&anim=0";

export const DEFAULT_VIEW_PATHS = {
  squatHigh: "/?ex=squatHigh&t=1&anim=0",
  pelvicTilt: "/?ex=pelvicTilt&t=0&anim=0",
  scapulaRetraction: "/?ex=scapulaRetraction&t=0&anim=0",
} as const;

export const FREE_ROTATION_DRAG_DEG = 60;
