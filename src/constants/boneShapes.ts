export type BonePoint = readonly [along: number, anterior: number, lateral: number];

export type BoneRadii = readonly [anterior: number, along: number, lateral: number];

export type ShaftPart = {
  kind: "shaft";
  name: string;
  from: BonePoint;
  to: BonePoint;
  radius: number;
};

export type KnobPart = { kind: "knob"; name: string; center: BonePoint; radii: BoneRadii };

export type BonePart = ShaftPart | KnobPart;

export type BoneShape = readonly BonePart[];

function shaft(name: string, from: BonePoint, to: BonePoint, radius: number): ShaftPart {
  return { kind: "shaft", name, from, to, radius };
}

function knob(name: string, center: BonePoint, radii: BoneRadii): KnobPart {
  return { kind: "knob", name, center, radii };
}

function round(radius: number): BoneRadii {
  return [radius, radius, radius];
}

export const FEMUR_SHAPE: BoneShape = [
  knob("femoralHead", [0, 0, 0], round(0.0135)),
  shaft("femoralNeck", [0, 0, 0], [0.07, -0.002, 0.026], 0.008),
  knob("greaterTrochanter", [0.05, -0.004, 0.032], [0.011, 0.014, 0.009]),
  knob("lesserTrochanter", [0.12, -0.007, 0.016], round(0.005)),
  shaft("femoralShaft", [0.06, 0, 0.028], [0.9, 0, 0.004], 0.0105),
  knob("lateralCondyle", [0.955, -0.004, 0.011], [0.015, 0.012, 0.009]),
  knob("medialCondyle", [0.955, -0.004, -0.011], [0.015, 0.012, 0.009]),
  knob("patella", [0.93, 0.022, 0.002], [0.006, 0.012, 0.01]),
];

export const TIBIA_SHAPE: BoneShape = [
  knob("tibialPlateau", [0.025, 0, 0], [0.017, 0.007, 0.024]),
  knob("tibialTuberosity", [0.07, 0.012, 0], [0.006, 0.012, 0.007]),
  shaft("tibialShaft", [0.04, 0.002, -0.003], [0.95, 0, -0.004], 0.0095),
  knob("medialMalleolus", [0.97, 0, -0.013], [0.007, 0.009, 0.005]),
  knob("fibularHead", [0.05, -0.008, 0.019], round(0.0055)),
  shaft("fibularShaft", [0.06, -0.007, 0.019], [0.97, -0.003, 0.016], 0.005),
  knob("lateralMalleolus", [1, -0.004, 0.016], [0.006, 0.01, 0.005]),
  knob("talus", [1, 0.002, 0], [0.012, 0.011, 0.012]),
];

const METATARSAL_COUNT = 5;

const PHALANX_TIPS = [0.97, 0.95, 0.92, 0.88, 0.84] as const;

const METATARSAL_ENDS = [0.74, 0.75, 0.73, 0.71, 0.68] as const;

function toe(index: number): BonePart[] {
  const end = METATARSAL_ENDS[index] ?? 0;
  const tip = PHALANX_TIPS[index] ?? 0;
  const isHallux = index === 0;
  return [
    shaft(
      `metatarsal${index + 1}`,
      [0.44, 0.022, -0.016 + 0.008 * index],
      [end, 0.008, -0.02 + 0.01 * index],
      isHallux ? 0.006 : 0.004,
    ),
    shaft(
      `phalanx${index + 1}`,
      [end + 0.01, 0.006, -0.021 + 0.0105 * index],
      [tip, 0.005, -0.021 + 0.0105 * index],
      isHallux ? 0.005 : 0.003,
    ),
  ];
}

export const FOOT_SHAPE: BoneShape = [
  knob("calcaneus", [0.12, 0.018, 0.002], [0.016, 0.024, 0.012]),
  knob("midfoot", [0.36, 0.027, 0], [0.009, 0.012, 0.022]),
  ...Array.from({ length: METATARSAL_COUNT }, (_, index) => toe(index)).flat(),
];

const FINGER_TIPS = [0.98, 1, 0.97, 0.88] as const;

function finger(index: number): BonePart[] {
  const tip = FINGER_TIPS[index] ?? 0;
  const anterior = 0.0115 - 0.0078 * index;
  return [
    shaft(
      `metacarpal${index + 2}`,
      [0.16, 0.008 - 0.0055 * index, 0],
      [0.5, 0.011 - 0.0075 * index, 0],
      0.0036,
    ),
    shaft(`proximalPhalanx${index + 2}`, [0.53, anterior, 0], [0.76, anterior, 0], 0.003),
    shaft(`distalPhalanx${index + 2}`, [0.78, anterior, 0], [tip, anterior, 0], 0.0026),
  ];
}

export const HAND_SHAPE: BoneShape = [
  knob("carpals", [0.1, 0.002, 0], [0.012, 0.009, 0.006]),
  shaft("metacarpal1", [0.12, 0.014, -0.006], [0.38, 0.022, -0.01], 0.004),
  shaft("phalanx1", [0.4, 0.023, -0.011], [0.62, 0.026, -0.012], 0.0035),
  ...Array.from({ length: FINGER_TIPS.length }, (_, index) => finger(index)).flat(),
];

export const HUMERUS_SHAPE: BoneShape = [
  knob("humeralHead", [0, -0.002, -0.002], round(0.0125)),
  knob("greaterTubercle", [0.04, 0.004, 0.01], [0.007, 0.009, 0.006]),
  shaft("humeralShaft", [0.05, 0, 0.003], [0.9, 0, 0], 0.0087),
  knob("lateralEpicondyle", [0.95, -0.002, 0.012], round(0.005)),
  knob("medialEpicondyle", [0.95, -0.003, -0.015], [0.005, 0.005, 0.007]),
  knob("humeralCondyle", [0.975, 0.002, -0.001], [0.0075, 0.007, 0.014]),
];

export const FOREARM_SHAPE: BoneShape = [
  knob("olecranon", [-0.02, -0.011, -0.004], [0.007, 0.012, 0.006]),
  shaft("ulnaShaft", [0.02, -0.007, -0.004], [0.97, -0.006, -0.002], 0.0052),
  knob("ulnarStyloid", [0.99, -0.007, -0.002], round(0.003)),
  knob("radialHead", [0.04, 0.003, 0.008], [0.006, 0.004, 0.006]),
  shaft("radiusShaft", [0.05, 0.003, 0.008], [0.96, 0.007, 0.004], 0.0052),
  knob("distalRadius", [0.98, 0.006, 0.003], [0.008, 0.006, 0.006]),
];

export const SPINE_SHAPE: BoneShape = [shaft("spine", [0, 0, 0], [1, 0, 0], 0.008)];
