import type { Vec2 } from "../../biomechanics/kinematics/vector";
import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import type { BodyModel } from "../../biomechanics/model/bodyModel";
import { sagittalReadouts } from "../../biomechanics/readouts/sagittalReadouts";
import type { Pose } from "../../biomechanics/solvers/poseSolver";
import type { ExerciseSolver } from "../../constants/exercises";
import {
  COMPENSATION_LABEL_BACK_OFFSET_M,
  COMPENSATION_LABEL_DROP_M,
  SCENE_LABEL_UNITS,
  type SceneLabelId,
  type SceneLabelUnit,
} from "../../constants/sceneLabels";
import { CENTIMETERS_PER_METER, RADIANS_PER_DEGREE } from "../../constants/units";
import type { VisualAids } from "../../constants/visualAids";

export type SceneLabel = {
  id: SceneLabelId;
  unit: SceneLabelUnit;
  value: number;
  anchor: Vec3;
};

function label(id: SceneLabelId, raw: number, point: Vec2): SceneLabel {
  const unit = SCENE_LABEL_UNITS[id];
  const value = unit === "degrees" ? raw / RADIANS_PER_DEGREE : raw * CENTIMETERS_PER_METER;
  return { id, unit, value, anchor: { x: point.x, y: point.y, z: 0 } };
}

function midpoint(a: Vec2, b: Vec2): Vec2 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function sagittalLabels(
  model: BodyModel,
  pose: Pose,
  aids: VisualAids,
  compensation: SceneLabelId,
): SceneLabel[] {
  const readouts = sagittalReadouts(pose, model);
  const { knee, hip, shoulder } = pose.joints;
  const midfootX = model.foot.midfoot;
  const labels = [
    label("kneeFlexion", readouts.kneeFlexionRad, knee),
    label("hipFlexion", readouts.hipFlexionRad, hip),
    label("torsoInclination", readouts.torsoInclinationRad, shoulder),
  ];
  if (aids.momentArms) {
    labels.push(
      label("hipMomentArm", readouts.momentArms.hip, midpoint(hip, { x: midfootX, y: hip.y })),
      label("kneeMomentArm", readouts.momentArms.knee, midpoint(knee, { x: midfootX, y: knee.y })),
    );
  }
  if (pose.compensationRad > 0) {
    labels.push(
      label(compensation, pose.compensationRad, {
        x: hip.x - COMPENSATION_LABEL_BACK_OFFSET_M,
        y: hip.y - COMPENSATION_LABEL_DROP_M,
      }),
    );
  }
  return labels;
}

export function sceneLabels(
  model: BodyModel,
  pose: Pose,
  kind: ExerciseSolver["kind"],
  aids: VisualAids,
): SceneLabel[] {
  if (!aids.labels) {
    return [];
  }
  switch (kind) {
    case "squat":
      return sagittalLabels(model, pose, aids, "compensation");
    case "hinge":
      return sagittalLabels(model, pose, aids, "lumbarFlexion");
    case "pelvicTilt":
      return [label("pelvicTilt", pose.angles.pelvicTiltRad, pose.joints.hip)];
    case "scapula":
      return [label("scapulaDistance", pose.scapula.medialDistance, pose.joints.shoulder)];
  }
}
