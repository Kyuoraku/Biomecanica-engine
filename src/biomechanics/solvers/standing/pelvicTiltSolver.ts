import {
  PELVIC_AMPLITUDE_DEFAULT_RAD,
  PELVIC_AMPLITUDE_RANGE_RAD,
} from "../../../constants/standing";
import { neutralScapula } from "../neutralScapula";
import type { PoseSolver } from "../poseSolver";
import { clampProgress, clampToRange } from "./clampToRange";
import { standingPose } from "./standingPose";

export function createPelvicTiltSolver(): PoseSolver {
  return {
    solve(model, input) {
      const amplitude = clampToRange(
        input.range,
        PELVIC_AMPLITUDE_RANGE_RAD,
        PELVIC_AMPLITUDE_DEFAULT_RAD,
      );
      const progress = clampProgress(input.progress);
      const tilt = model.pelvicTiltRad + amplitude * (1 - 2 * progress);
      return standingPose(model, neutralScapula(model), tilt);
    },
  };
}
