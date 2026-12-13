import { DEFAULT_CAMERA_VIEW } from "../../src/constants/cameraViews";
import { DEFAULT_EXERCISE } from "../../src/constants/exercises";
import { DEFAULT_MODEL_A_PRESET } from "../../src/constants/presets";
import { DEFAULT_PROGRESS } from "../../src/constants/url";

export const BOTTOM_PAUSED_SEARCH = "?ex=squatHigh&t=1&anim=0";

export const BOTTOM_PAUSED_PATH = `/${BOTTOM_PAUSED_SEARCH}`;

export const MIDDLE_PAUSED_PATH = "/?ex=squatHigh&t=0.5&anim=0";

export const ANIMATED_BOTTOM_SEARCH = "?ex=squatHigh&t=1";

export const INVALID_SEARCH = "?ex=benchPress&t=abc&a=giant&anim=maybe";

export const INVALID_PAUSED_PATH = "/?ex=benchPress&t=abc&a=giant&anim=0";

export const DEFAULT_CONFIG = {
  exercise: DEFAULT_EXERCISE,
  progress: DEFAULT_PROGRESS,
  modelA: DEFAULT_MODEL_A_PRESET,
  modelB: null,
  view: DEFAULT_CAMERA_VIEW,
  sideBySide: true,
} as const;

export const OUT_OF_RANGE_TIMES = [
  { search: "?t=7", progress: 1 },
  { search: "?t=-2", progress: 0 },
  { search: "?t=", progress: 0 },
] as const;

export const PROGRESS_SAMPLES = [0, 0.25, 0.5, 0.75, 0.9] as const;

export const HALF_CYCLE_FRACTION = 0.5;

export const PROGRESS_PRECISION_DIGITS = 9;

export const SAME_URL_CAPTURES = 2;
