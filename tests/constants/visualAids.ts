export const POSITION_PRECISION_DIGITS = 9;

export const PROGRESS_SAMPLES = [0, 0.5, 1] as const;

export const SQUATS = ["squatHigh", "squatLow", "squatFront"] as const;

export const PRESET_SAMPLES = ["shortFemur", "longFemur", "stiffAnkle"] as const;

export const ALL_AIDS = "midfoot,centerOfMass,momentArms,trajectory,opaquePlates,labels";

export const AIDS_PATH_DEFAULT = "/?ex=squatHigh&t=0.6&b=longFemur&cam=lateral&anim=0";

export const AIDS_PATH_NONE = "/?ex=squatHigh&t=0.6&b=longFemur&cam=lateral&aids=&anim=0";

export const AIDS_PATH_CENTER_ONLY =
  "/?ex=squatHigh&t=0.6&b=longFemur&cam=lateral&aids=centerOfMass&anim=0";

export const PLATES_TRANSLUCENT_PATH = "/?ex=squatLow&t=1&cam=lateral&anim=0";

export const PLATES_OPAQUE_PATH =
  "/?ex=squatLow&t=1&cam=lateral&aids=midfoot,centerOfMass,momentArms,trajectory,opaquePlates&anim=0";
