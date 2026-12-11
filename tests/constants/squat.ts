import { WINTER_BODY_PARAMS } from "../../src/constants/bodyParams";

export const DEGREE = Math.PI / 180;

export const DEFAULT_RANGE_RAD = 100 * DEGREE;

export const DEFAULT_LOAD = 1;

export const PROGRESS_SAMPLES = [0, 0.25, 0.5, 0.75, 1] as const;

export const MIDFOOT_TOLERANCE_M = 0.001;

export const BOTTOM = {
  progress: 1,
  range: DEFAULT_RANGE_RAD,
  loadFraction: DEFAULT_LOAD,
} as const;

export const TOP = { progress: 0, range: DEFAULT_RANGE_RAD, loadFraction: DEFAULT_LOAD } as const;

export const ANGLE_PRECISION_DIGITS = 9;

export const IMPOSSIBLE_FRONT_LOAD = {
  params: {
    ...WINTER_BODY_PARAMS,
    femurPct: 30,
    torsoPct: 23,
    tibiaPct: 20,
    ankleDorsiflexionDeg: 5,
    hipFlexionDeg: 85,
  },
  input: { progress: 0, range: DEFAULT_RANGE_RAD, loadFraction: 3 },
} as const;

export const FREE_DORSIFLEXION_CASE = {
  input: { progress: 0.86, range: DEFAULT_RANGE_RAD, loadFraction: DEFAULT_LOAD },
} as const;

export const EXCESSIVE_RANGE_RAD = 160 * DEGREE;

export const ANGLE_EPSILON_RAD = 1e-12;
