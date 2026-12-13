import {
  forwardKinematics,
  type SagittalAngles,
} from "../../biomechanics/kinematics/forwardKinematics";
import { solveArm } from "../../biomechanics/kinematics/solveArm";
import type { Vec2 } from "../../biomechanics/kinematics/vector";
import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import type { BodyModel } from "../../biomechanics/model/bodyModel";
import { neutralScapula, shoulderHalfWidth } from "../../biomechanics/solvers/neutralScapula";
import type { ScapulaState } from "../../biomechanics/solvers/poseSolver";
import type { GripMode } from "../../constants/grips";
import { HEAD_TILT_TO_TORSO_RATIO } from "../../constants/head";
import { HIP_JOINT_HALF_WIDTH_HEIGHT_FRACTION } from "../../constants/skeletonLayout";
import { RADIANS_PER_DEGREE } from "../../constants/units";
import type { SagittalFrame } from "./sagittalFrame";

export const BODY_SIDES = [1, -1] as const;

export type BodySide = (typeof BODY_SIDES)[number];

export type LimbJoints = {
  side: BodySide;
  heel: Vec3;
  toe: Vec3;
  ankle: Vec3;
  knee: Vec3;
  hip: Vec3;
  shoulder: Vec3;
  elbow: Vec3;
  wrist: Vec3;
};

export type AxialPosture = {
  pelvicTiltRad: number;
  scapula: ScapulaState;
};

export type SkeletonPose = {
  limbs: LimbJoints[];
  pelvisCenter: Vec3;
  shoulderCenter: Vec3;
  headCenter: Vec3;
  pelvicTiltRad: number;
  pelvisFrame: SagittalFrame;
  torsoFrame: SagittalFrame;
  headTiltRad: number;
  scapula: ScapulaState;
};

export function neutralPosture(model: BodyModel): AxialPosture {
  return { pelvicTiltRad: model.pelvicTiltRad, scapula: neutralScapula(model) };
}

function at(point: Vec2, z: number): Vec3 {
  return { x: point.x, y: point.y, z };
}

export function skeletonPose(
  model: BodyModel,
  angles: SagittalAngles,
  grip: GripMode,
  hands: Vec2 | null,
  posture: AxialPosture = neutralPosture(model),
): SkeletonPose {
  const joints = forwardKinematics(model, angles);
  const hipHalf = HIP_JOINT_HALF_WIDTH_HEIGHT_FRACTION * model.height;
  const shoulderHalf = shoulderHalfWidth(model, posture.scapula);
  const shoulderJoint = { x: joints.shoulder.x, y: joints.shoulder.y + posture.scapula.vertical };
  const pelvisCenter = at(joints.hip, 0);
  const limbs = BODY_SIDES.map((side) => {
    const shoulder = at(shoulderJoint, side * shoulderHalf);
    const arm = solveArm(model, { ...shoulder, z: shoulderHalf }, grip, hands);
    return {
      side,
      heel: { x: model.foot.heel, y: 0, z: side * hipHalf },
      toe: { x: model.foot.toe, y: 0, z: side * hipHalf },
      ankle: at(joints.ankle, side * hipHalf),
      knee: at(joints.knee, side * hipHalf),
      hip: at(joints.hip, side * hipHalf),
      shoulder,
      elbow: { ...arm.elbow, z: side * arm.elbow.z },
      wrist: { ...arm.wrist, z: side * arm.wrist.z },
    };
  });
  return {
    limbs,
    pelvisCenter,
    shoulderCenter: at(shoulderJoint, 0),
    headCenter: at(joints.headCenter, 0),
    pelvicTiltRad: posture.pelvicTiltRad,
    pelvisFrame: { origin: pelvisCenter, angle: angles.torsoRad + posture.pelvicTiltRad },
    torsoFrame: { origin: pelvisCenter, angle: angles.torsoRad },
    headTiltRad: angles.torsoRad * HEAD_TILT_TO_TORSO_RATIO,
    scapula: posture.scapula,
  };
}

export function torsoThighClearanceDeg(model: BodyModel, angles: SagittalAngles): number {
  const { knee, hip, shoulder } = forwardKinematics(model, angles);
  const thigh = { x: knee.x - hip.x, y: knee.y - hip.y };
  const torso = { x: shoulder.x - hip.x, y: shoulder.y - hip.y };
  const cosine =
    (thigh.x * torso.x + thigh.y * torso.y) /
    (Math.hypot(thigh.x, thigh.y) * Math.hypot(torso.x, torso.y));
  return Math.acos(Math.max(-1, Math.min(1, cosine))) / RADIANS_PER_DEGREE;
}
