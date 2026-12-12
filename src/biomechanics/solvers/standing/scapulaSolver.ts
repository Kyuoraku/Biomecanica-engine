import {
  DEPRESSED_SHIFT_HEIGHT_FRACTION,
  ELEVATED_SHIFT_HEIGHT_FRACTION,
  PROTRACTED_MEDIAL_SHIFT_HEIGHT_FRACTION,
  RETRACTED_MEDIAL_SHIFT_HEIGHT_FRACTION,
  SCAPULA_AMPLITUDE_DEFAULT,
  SCAPULA_AMPLITUDE_RANGE,
  type ScapulaMode,
} from "../../../constants/standing";
import type { BodyModel } from "../../model/bodyModel";
import { neutralScapula } from "../neutralScapula";
import type { PoseSolver, ScapulaState } from "../poseSolver";
import { clampProgress, clampToRange } from "./clampToRange";
import { standingPose } from "./standingPose";

function lerp(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
}

export function scapulaState(
  model: BodyModel,
  mode: ScapulaMode,
  amplitude: number,
  progress: number,
): ScapulaState {
  const neutral = neutralScapula(model);
  const height = model.height;
  if (mode === "retraction") {
    const shift = lerp(
      PROTRACTED_MEDIAL_SHIFT_HEIGHT_FRACTION,
      RETRACTED_MEDIAL_SHIFT_HEIGHT_FRACTION,
      progress,
    );
    return { ...neutral, medialDistance: neutral.medialDistance + amplitude * shift * height };
  }
  const shift = lerp(DEPRESSED_SHIFT_HEIGHT_FRACTION, ELEVATED_SHIFT_HEIGHT_FRACTION, progress);
  return { ...neutral, vertical: amplitude * shift * height };
}

export function createScapulaSolver(mode: ScapulaMode): PoseSolver {
  return {
    solve(model, input) {
      const amplitude = clampToRange(
        input.range,
        SCAPULA_AMPLITUDE_RANGE,
        SCAPULA_AMPLITUDE_DEFAULT,
      );
      const scapula = scapulaState(model, mode, amplitude, clampProgress(input.progress));
      return standingPose(model, scapula, model.pelvicTiltRad);
    },
  };
}
