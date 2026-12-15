export const VISUAL_AID_IDS = [
  "midfoot",
  "centerOfMass",
  "momentArms",
  "trajectory",
  "opaquePlates",
  "labels",
] as const;

export type VisualAidId = (typeof VISUAL_AID_IDS)[number];

export type VisualAids = Record<VisualAidId, boolean>;

export const DEFAULT_VISUAL_AIDS: VisualAids = {
  midfoot: true,
  centerOfMass: true,
  momentArms: true,
  trajectory: true,
  opaquePlates: false,
  labels: false,
};

export const AIDS_LIST_SEPARATOR = ",";

export const MIDFOOT_LINE_HEIGHT_FRACTION = 1.08;

export const MIDFOOT_DASH_M = 0.03;

export const MIDFOOT_GAP_M = 0.025;

export const CENTER_OF_MASS_RADIUS_M = 0.022;

export const CENTER_OF_MASS_SEGMENTS = 16;

export const CENTER_OF_MASS_RINGS = 8;

export const CENTER_OF_MASS_DARK_COLOR = 0x1c2220;

export const CENTER_OF_MASS_LIGHT_COLOR = 0xffffff;

export const KNEE_MOMENT_ARM_OPACITY = 0.5;

export const TRAJECTORY_SAMPLES = 60;

export const BAR_COLOR = 0x6b6b6b;

export const BAR_METALNESS = 0.6;

export const BAR_ROUGHNESS = 0.35;

export const BAR_RADIUS_M = 0.0125;

export const BAR_LENGTH_M = 2.2;

export const COLLAR_OFFSET_M = 0.8;

export const COLLAR_SIZE_M = 0.03;

export const PLATE_OFFSET_M = 0.87;

export const PLATE_COLOR = 0x2b2b2b;

export const PLATE_ROUGHNESS = 0.7;

export const PLATE_BASE_RADIUS_M = 0.225;

export const PLATE_LOAD_RANGE = { min: 0.35, max: 1.6 } as const;

export const PLATE_BASE_THICKNESS_M = 0.06;

export const PLATE_THICKNESS_PER_LOAD_M = 0.04;

export const TRANSLUCENT_PLATE_OPACITY = 0.18;

export const CYLINDER_SEGMENTS = 24;
