export const LABEL_VALUE_PRECISION_DIGITS = 9;

export const SCREEN_PRECISION_DIGITS = 6;

export const VIEWPORT = { width: 1000, height: 700 } as const;

export const ORBIT_CAMERA_POSITIONS = [
  { x: 0, y: 1, z: 4.7 },
  { x: 3.2, y: 1.6, z: 3.2 },
  { x: -2.5, y: 2.5, z: 3 },
] as const;

export const BEHIND_CAMERA_POSITION = { x: 0, y: 1, z: -4.7 } as const;

export const COMPENSATING_SEARCH = "?ex=squatHigh&a=longFemur&t=1";

export const UPRIGHT_FRONT_SQUAT_SEARCH = "?ex=squatFront&a=shortFemur&t=1";

export const LABELS_PATH_LATERAL =
  "/?ex=squatHigh&t=0.8&b=longFemur&cam=lateral&anim=0&aids=midfoot,centerOfMass,momentArms,trajectory,labels";

export const LABELS_PATH_THREE_QUARTER =
  "/?ex=squatHigh&t=0.8&b=longFemur&cam=threeQuarter&anim=0&aids=midfoot,centerOfMass,momentArms,trajectory,labels";

export const LABELS_PATH_VALUES_EN =
  "/?ex=squatLow&t=1&cam=lateral&anim=0&aids=midfoot,centerOfMass,momentArms,trajectory,labels&lng=en";

export const LABELS_PATH_PELVIS =
  "/?ex=pelvicTilt&t=1&anim=0&aids=midfoot,centerOfMass,momentArms,trajectory,labels";

export const LABELS_PATH_SCAPULA =
  "/?ex=scapulaRetraction&t=1&anim=0&aids=midfoot,centerOfMass,momentArms,trajectory,labels";

export const LABELS_PATH_COMPENSATION =
  "/?ex=squatHigh&a=longFemur&t=1&cam=lateral&anim=0&aids=midfoot,centerOfMass,momentArms,trajectory,labels";

export const LABELS_PATH_NO_COMPENSATION =
  "/?ex=squatFront&a=shortFemur&t=1&cam=lateral&anim=0&aids=midfoot,centerOfMass,momentArms,trajectory,labels";

export const ORBIT_DEGREES = 60;

export const LABELS_ON = "&aids=midfoot,centerOfMass,momentArms,trajectory,labels";

export const LABELS_PATH_DEFAULT = "/?ex=squatHigh&t=0.8&cam=lateral&anim=0";
