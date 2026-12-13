export const PROGRESS_SAMPLES = [0, 0.5, 1] as const;

export const PRESET_PAIRS = [
  ["shortFemur", "longFemur"],
  ["longFemur", "shortFemur"],
  ["stiffAnkle", "limitedHip"],
] as const;

export const SQUAT_EXERCISES_FOR_LAYOUT = ["squatHigh", "squatLow", "squatFront"] as const;

export const POSITION_PRECISION_DIGITS = 9;

export const TWO_ACTORS_LATERAL_PATH = "/?cam=lateral&b=longFemur&t=1&anim=0";

export const TWO_ACTORS_FRONTAL_PATH = "/?cam=frontal&b=longFemur&t=1&anim=0";

export const TWO_ACTORS_POSTERIOR_PATH = "/?cam=posterior&b=longFemur&t=1&anim=0";

export const OVERLAID_LATERAL_PATH = "/?cam=lateral&b=longFemur&t=1&side=0&anim=0";

export const SINGLE_ACTOR_LATERAL_PATH = "/?cam=lateral&t=1&anim=0";
