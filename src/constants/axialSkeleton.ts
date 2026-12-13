import { RADIANS_PER_DEGREE } from "./units";

export type FramePoint = readonly [forward: number, up: number, lateral: number];

export type EllipsoidPart = {
  name: string;
  center: FramePoint;
  radii: FramePoint;
  yawPerSide: number;
  roll: number;
};

export type RodPart = { name: string; from: FramePoint; to: FramePoint; radius: number };

export const PELVIS_ILIUM: EllipsoidPart = {
  name: "ilium",
  center: [-0.005, 0.048, 0.06],
  radii: [0.05, 0.036, 0.009],
  yawPerSide: -0.5,
  roll: 0,
};

export const PELVIS_SACRUM: EllipsoidPart = {
  name: "sacrum",
  center: [-0.045, 0.035, 0],
  radii: [0.016, 0.04, 0.027],
  yawPerSide: 0,
  roll: -0.45,
};

export const PELVIS_ACETABULUM: EllipsoidPart = {
  name: "acetabulum",
  center: [0, 0, 0.05],
  radii: [0.018, 0.018, 0.018],
  yawPerSide: 0,
  roll: 0,
};

export const PELVIS_RAMI: readonly RodPart[] = [
  {
    name: "ischiopubicRamus",
    from: [0.032, -0.018, 0.01],
    to: [-0.025, -0.045, 0.04],
    radius: 0.0045,
  },
  { name: "ischium", from: [-0.025, -0.045, 0.04], to: [-0.01, 0, 0.05], radius: 0.005 },
  {
    name: "superiorPubicRamus",
    from: [0.032, -0.018, 0.01],
    to: [0.012, 0.004, 0.05],
    radius: 0.0045,
  },
];

export const ASIS_POINT: FramePoint = [0.038, 0.05, 0.068];

export const PSIS_POINT: FramePoint = [-0.05, 0.05, 0.025];

export const ASIS_RADIUS_HEIGHT_FRACTION = 0.008;

export const PSIS_RADIUS_HEIGHT_FRACTION = 0.007;

export const SACRUM_TOP_POINT: FramePoint = [-0.028, 0.058, 0];

export const THORACOLUMBAR_POINT: FramePoint = [-0.03, 0.155, 0];

export const CERVICOTHORACIC_FORWARD_HEIGHT_FRACTION = -0.036;

export const CERVICOTHORACIC_ABOVE_SHOULDER_HEIGHT_FRACTION = 0.012;

export const SKULL_BASE_OFFSET: FramePoint = [-0.012, -0.05, 0];

export const LORDOSIS_BASE_HEIGHT_FRACTION = 0.016;

export const LORDOSIS_PER_RAD_HEIGHT_FRACTION = 0.0011 / RADIANS_PER_DEGREE;

export const KYPHOSIS_HEIGHT_FRACTION = -0.028;

export const CERVICAL_LORDOSIS_HEIGHT_FRACTION = 0.012;

export type SpineRegion = { name: string; vertebrae: number; radius: number };

export const SPINE_REGIONS: readonly [SpineRegion, SpineRegion, SpineRegion] = [
  { name: "lumbar", vertebrae: 5, radius: 0.017 },
  { name: "thoracic", vertebrae: 12, radius: 0.013 },
  { name: "cervical", vertebrae: 7, radius: 0.009 },
];

export const VERTEBRA_GAP_FRACTION = 0.12;

export const RIB_COUNT = 10;

export const RIB_LOWEST_UP_HEIGHT_FRACTION = 0.12;

export const RIB_SPACING_HEIGHT_FRACTION = 0.0175;

export const RIB_FORWARD_TOP_HEIGHT_FRACTION = 0.006;

export const RIB_FORWARD_DROP_HEIGHT_FRACTION = 0.004;

export const RIB_HALF_DEPTH_HEIGHT_FRACTION = 0.058;

export const RIB_HALF_WIDTH_HEIGHT_FRACTION = 0.088;

export const RIB_SIZE_PHASE = 1.4;

export const RIB_SIZE_PERIOD = 11.5;

export const RIB_TILT_RAD = 0.22;

export const RIB_TUBE_RATIO = 0.035;

export const RIB_TUBE_SEGMENTS = 6;

export const RIB_RING_SEGMENTS = 32;

export const STERNUM_BOTTOM: FramePoint = [0.066, 0.15, 0];

export const STERNUM_TOP_FORWARD_HEIGHT_FRACTION = 0.062;

export const STERNUM_TOP_BELOW_SHOULDER_HEIGHT_FRACTION = 0.008;

export const STERNUM_RADIUS_HEIGHT_FRACTION = 0.01;

export const STERNOCLAVICULAR_POINT: FramePoint = [0.06, -0.005, 0.016];

export const CLAVICLE_RADIUS_HEIGHT_FRACTION = 0.0045;

export const SCAPULA_BACK_HEIGHT_FRACTION = -0.058;

export const SCAPULA_WRAP_RATIO = 0.35;

export const SCAPULA_PROTRACTION_ADVANCE_RATIO = 0.5;

export const SCAPULA_WIDTH_HEIGHT_FRACTION = 0.075;

export type ScapulaPoint = readonly [up: number, beyondMedial: number];

export const SCAPULA_OUTLINE: readonly ScapulaPoint[] = [
  [-0.022, 0],
  [-0.01, 0.035],
  [-0.025, 0.075],
  [-0.07, 0.06],
  [-0.118, 0.01],
];

export const SCAPULA_SPINE_ROOT: ScapulaPoint = [-0.04, 0];

export const ACROMION: ScapulaPoint = [0.012, 0.085];

export const SCAPULA_THICKNESS_HEIGHT_FRACTION = 0.003;

export const SCAPULA_SPINE_RADIUS_HEIGHT_FRACTION = 0.004;

export const SKULL_PARTS: readonly EllipsoidPart[] = [
  {
    name: "cranium",
    center: [-0.006, 0.006, 0],
    radii: [0.054, 0.055, 0.043],
    yawPerSide: 0,
    roll: 0,
  },
  {
    name: "maxilla",
    center: [0.034, -0.024, 0],
    radii: [0.022, 0.026, 0.032],
    yawPerSide: 0,
    roll: 0,
  },
  {
    name: "mandible",
    center: [0.026, -0.05, 0],
    radii: [0.026, 0.014, 0.03],
    yawPerSide: 0,
    roll: 0,
  },
];
