export const SCENE_LABEL_IDS = [
  "kneeFlexion",
  "hipFlexion",
  "torsoInclination",
  "hipMomentArm",
  "kneeMomentArm",
  "pelvicTilt",
  "scapulaDistance",
  "compensation",
  "lumbarFlexion",
] as const;

export type SceneLabelId = (typeof SCENE_LABEL_IDS)[number];

export type SceneLabelUnit = "degrees" | "centimeters";

export const SCENE_LABEL_UNITS: Record<SceneLabelId, SceneLabelUnit> = {
  kneeFlexion: "degrees",
  hipFlexion: "degrees",
  torsoInclination: "degrees",
  hipMomentArm: "centimeters",
  kneeMomentArm: "centimeters",
  pelvicTilt: "degrees",
  scapulaDistance: "centimeters",
  compensation: "degrees",
  lumbarFlexion: "degrees",
};

export const SCENE_LABEL_FRACTION_DIGITS: Record<SceneLabelUnit, number> = {
  degrees: 0,
  centimeters: 1,
};

export const COMPENSATION_LABEL_BACK_OFFSET_M = 0.16;

export const COMPENSATION_LABEL_DROP_M = 0.08;

export const SCENE_LABEL_ATTRIBUTE = "data-label";

export const SCENE_LABEL_ACTOR_ATTRIBUTE = "data-actor";

export const SCENE_LABEL_VALUE_ATTRIBUTE = "data-value";
