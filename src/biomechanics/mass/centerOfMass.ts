import {
  ARM_CENTER_FROM_SHOULDER_FRACTION,
  FOOT_CENTER_ANKLE_HEIGHT_FRACTION,
  FOREARM_CENTER_FROM_ELBOW_FRACTION,
  type MassSegment,
  SEGMENT_MASS_FRACTION,
  SHANK_CENTER_FROM_KNEE_FRACTION,
  THIGH_CENTER_FROM_HIP_FRACTION,
  TRUNK_CENTER_FROM_HIP_FRACTION,
} from "../../constants/segmentMasses";
import type { SagittalJoints } from "../kinematics/forwardKinematics";
import type { Vec2 } from "../kinematics/vector";
import type { BodyModel } from "../model/bodyModel";

export type ArmJoints = {
  elbow: Vec2;
  hand: Vec2;
};

export type MassPoint = {
  segment: MassSegment;
  mass: number;
  position: Vec2;
};

export type Load = {
  bodyWeightFraction: number;
  position: Vec2;
};

function along(from: Vec2, to: Vec2, fraction: number): Vec2 {
  return { x: from.x + (to.x - from.x) * fraction, y: from.y + (to.y - from.y) * fraction };
}

export function segmentMassPoints(
  model: BodyModel,
  joints: SagittalJoints,
  arm: ArmJoints,
): MassPoint[] {
  const positions: Record<MassSegment, Vec2> = {
    feet: {
      x: (model.foot.heel + model.foot.toe) / 2,
      y: model.lengths.ankleHeight * FOOT_CENTER_ANKLE_HEIGHT_FRACTION,
    },
    shanks: along(joints.knee, joints.ankle, SHANK_CENTER_FROM_KNEE_FRACTION),
    thighs: along(joints.hip, joints.knee, THIGH_CENTER_FROM_HIP_FRACTION),
    trunk: along(joints.hip, joints.shoulder, TRUNK_CENTER_FROM_HIP_FRACTION),
    headNeck: joints.headCenter,
    arms: along(joints.shoulder, arm.elbow, ARM_CENTER_FROM_SHOULDER_FRACTION),
    forearmsHands: along(arm.elbow, arm.hand, FOREARM_CENTER_FROM_ELBOW_FRACTION),
  };
  return (Object.keys(SEGMENT_MASS_FRACTION) as MassSegment[]).map((segment) => ({
    segment,
    mass: SEGMENT_MASS_FRACTION[segment],
    position: positions[segment],
  }));
}

export function weightedCenter(points: readonly { mass: number; position: Vec2 }[]): Vec2 {
  const total = points.reduce((sum, point) => sum + point.mass, 0);
  const x = points.reduce((sum, point) => sum + point.mass * point.position.x, 0);
  const y = points.reduce((sum, point) => sum + point.mass * point.position.y, 0);
  return { x: x / total, y: y / total };
}

export function bodyCenterOfMass(model: BodyModel, joints: SagittalJoints, arm: ArmJoints): Vec2 {
  return weightedCenter(segmentMassPoints(model, joints, arm));
}

export function systemCenterOfMass(body: Vec2, load: Load | null): Vec2 {
  if (load === null || load.bodyWeightFraction === 0) {
    return body;
  }
  return weightedCenter([
    { mass: 1, position: body },
    { mass: load.bodyWeightFraction, position: load.position },
  ]);
}
