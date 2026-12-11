import {
  KNEE_TRAVEL_FACTOR,
  SHIN_RAMP_THIGH_RAD,
  type SquatBar,
  START_HIP_SHIFT_RAD,
} from "../../../constants/squat";
import type { BodyModel } from "../../model/bodyModel";

export type LegAngles = {
  shinRad: number;
  thighRad: number;
};

export function squatLegAngles(
  model: BodyModel,
  bar: SquatBar,
  depthRad: number,
  freeDorsiflexionUsed: number,
): LegAngles {
  const maximum = model.limits.ankleDorsiflexionRad;
  const ramp = Math.min(1, depthRad / SHIN_RAMP_THIGH_RAD);
  const thighRad = depthRad - START_HIP_SHIFT_RAD * (1 - ramp) * (1 - ramp);
  const base = Math.min(
    maximum,
    maximum * Math.sin((ramp * Math.PI) / 2) * KNEE_TRAVEL_FACTOR[bar],
  );
  return { shinRad: base + (maximum - base) * freeDorsiflexionUsed, thighRad };
}
