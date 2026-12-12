import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import type { BodyModel } from "../../biomechanics/model/bodyModel";
import { neutralScapula } from "../../biomechanics/solvers/neutralScapula";
import {
  ACROMION,
  SCAPULA_BACK_HEIGHT_FRACTION,
  SCAPULA_OUTLINE,
  SCAPULA_PROTRACTION_ADVANCE_RATIO,
  SCAPULA_SPINE_ROOT,
  SCAPULA_WIDTH_HEIGHT_FRACTION,
  SCAPULA_WRAP_RATIO,
  type ScapulaPoint,
  STERNOCLAVICULAR_POINT,
} from "../../constants/axialSkeleton";
import { frameOffset, framePoint } from "./sagittalFrame";
import type { SkeletonPose } from "./skeletonPose";

export type ScapulaLandmarks = {
  outline: Vec3[];
  spineRoot: Vec3;
  acromion: Vec3;
  sternoclavicular: Vec3;
};

export function scapulaLandmarks(
  model: BodyModel,
  pose: SkeletonPose,
  side: number,
): ScapulaLandmarks {
  const { height } = model;
  const { medialDistance, vertical } = pose.scapula;
  const protraction = Math.max(0, medialDistance - neutralScapula(model).medialDistance);
  const point = ([up, beyondMedial]: ScapulaPoint): Vec3 => {
    const lateral = medialDistance + beyondMedial * height;
    const forward =
      SCAPULA_BACK_HEIGHT_FRACTION * height +
      beyondMedial * height * SCAPULA_WRAP_RATIO +
      (protraction * SCAPULA_PROTRACTION_ADVANCE_RATIO * beyondMedial) /
        SCAPULA_WIDTH_HEIGHT_FRACTION;
    return frameOffset(
      pose.torsoFrame,
      forward,
      model.lengths.torso + up * height + vertical,
      side * lateral,
    );
  };
  return {
    outline: SCAPULA_OUTLINE.map(point),
    spineRoot: point(SCAPULA_SPINE_ROOT),
    acromion: point(ACROMION),
    sternoclavicular: framePoint(
      { ...pose.torsoFrame, origin: frameOffset(pose.torsoFrame, 0, model.lengths.torso, 0) },
      STERNOCLAVICULAR_POINT,
      height,
      side,
    ),
  };
}
