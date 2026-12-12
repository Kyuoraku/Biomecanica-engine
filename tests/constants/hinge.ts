export const DEGREE = Math.PI / 180;

export const DEFAULT_RANGE_RAD = 75 * DEGREE;

export const DEFAULT_LOAD = 0.6;

export const HEAVY_LOAD = 5;

export const PROGRESS_SAMPLES = [0, 0.25, 0.5, 0.75, 1] as const;

export const MIDFOOT_TOLERANCE_M = 0.001;

export const BOTTOM = {
  progress: 1,
  range: DEFAULT_RANGE_RAD,
  loadFraction: DEFAULT_LOAD,
} as const;

export const SHALLOW = { progress: 1, range: 30 * DEGREE, loadFraction: DEFAULT_LOAD } as const;

export const HAMSTRING_LIMITS_DEG = [115, 100, 85, 70, 60] as const;

export const LOOSE_HAMSTRINGS_DEG = 115;

export const SHOULDER_HALF_WIDTH_FRACTION = 0.11;

export const FAR_SHOULDER_OFFSET_M = 2;

export const ANGLE_PRECISION_DIGITS = 12;

export const FAR_SHOULDER_HEIGHT_M = 1;
