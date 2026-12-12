import {
  SCAPULA_MEDIAL_DISTANCE_HEIGHT_FRACTION,
  SHOULDER_BEYOND_SCAPULA_HEIGHT_FRACTION,
} from "../../constants/skeletonLayout";
import type { BodyModel } from "../model/bodyModel";
import type { ScapulaState } from "./poseSolver";

export function neutralScapula(model: BodyModel): ScapulaState {
  return { medialDistance: SCAPULA_MEDIAL_DISTANCE_HEIGHT_FRACTION * model.height, vertical: 0 };
}

export function shoulderHalfWidth(model: BodyModel, scapula: ScapulaState): number {
  return scapula.medialDistance + SHOULDER_BEYOND_SCAPULA_HEIGHT_FRACTION * model.height;
}
