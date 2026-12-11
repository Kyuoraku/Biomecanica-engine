export const POSITION_PRECISION_DIGITS = 9;

export const DEGREE = Math.PI / 180;

export const SQUAT_LIKE_ANGLES = {
  shinRad: 30 * DEGREE,
  thighRad: 95 * DEGREE,
  torsoRad: 40 * DEGREE,
} as const;

export const LOW_BAR_HANDS = { x: 0.08, y: 0.95 } as const;

export const FRONT_BAR_HANDS = { x: 0.25, y: 1.15 } as const;

export const ANIMATION_STEPS = 12;

export const ANIMATION_MAX_ANGLES = {
  shinRad: 35 * DEGREE,
  thighRad: 100 * DEGREE,
  torsoRad: 50 * DEGREE,
} as const;

export const LIMIT_POSE_ANGLES = {
  shinRad: 35 * DEGREE,
  thighRad: 92 * DEGREE,
  torsoRad: 63 * DEGREE,
} as const;

export const BROKEN_LOW_BAR_ANGLES = {
  shinRad: 28 * DEGREE,
  thighRad: 100 * DEGREE,
  torsoRad: 76 * DEGREE,
} as const;

export const LATERAL_DRAG_DEG = -39;

export const FRONTAL_DRAG_DEG = 90;

export const ARM_PRECISION_DIGITS = 4;

export const JOINT_PRECISION_DIGITS = 6;

export const ZERO_LENGTH_POINT = { x: 0.1, y: 0.5, z: 0.08 } as const;

export const ZERO_LENGTH_REST = 0.4;

export const ANATOMICAL_PARTS = {
  femur: [
    "femoralHead",
    "femoralNeck",
    "greaterTrochanter",
    "lesserTrochanter",
    "femoralShaft",
    "lateralCondyle",
    "medialCondyle",
    "patella",
  ],
  tibia: [
    "tibialPlateau",
    "tibialShaft",
    "medialMalleolus",
    "fibularHead",
    "fibularShaft",
    "lateralMalleolus",
  ],
  humerus: ["humeralHead", "humeralShaft", "lateralEpicondyle", "medialEpicondyle"],
  forearm: ["olecranon", "ulnaShaft", "radialHead", "radiusShaft"],
  foot: ["calcaneus", "metatarsal1", "metatarsal5", "phalanx1", "phalanx5"],
  hand: ["carpals", "metacarpal1", "metacarpal5", "distalPhalanx2", "distalPhalanx5"],
} as const;

export const MIRROR_POSES = [{ shinRad: 0, thighRad: 0, torsoRad: 0 }, SQUAT_LIKE_ANGLES] as const;

export const CLOSE_UP_WHEEL_STEPS = 10;

export const CLOSE_UP_WHEEL_DELTA = -150;
