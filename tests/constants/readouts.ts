export const DEGREE = Math.PI / 180;

export const SQUAT_BOTTOM = { progress: 1, range: 100 * DEGREE, loadFraction: 1 } as const;

export const SQUAT_TOP = { progress: 0, range: 100 * DEGREE, loadFraction: 1 } as const;

export const HINGE_BOTTOM = { progress: 1, range: 80 * DEGREE, loadFraction: 0.5 } as const;

export const HINGE_SHALLOW = { progress: 1, range: 20 * DEGREE, loadFraction: 0.5 } as const;

export const PROGRESS_SAMPLES = [0, 0.25, 0.5, 0.75, 1] as const;

export const DISTANCE_PRECISION_DIGITS = 12;

export const JUST_ABOVE_RAD = 0.1 * DEGREE;

export const BEHIND_MIDFOOT_SHIFT_M = 0.3;

export const STANDING_TOP = { progress: 0, range: 14 * DEGREE, loadFraction: 0 } as const;
