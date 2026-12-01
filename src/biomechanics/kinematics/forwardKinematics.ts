import {
  HEAD_CENTER_BELOW_VERTEX_HEIGHT_FRACTION,
  HEAD_TILT_TO_TORSO_RATIO,
} from "../../constants/head";
import type { BodyModel } from "../model/bodyModel";
import type { Vec2 } from "./vector";

export type SagittalAngles = {
  shinRad: number;
  thighRad: number;
  torsoRad: number;
};

export type SagittalJoints = {
  ankle: Vec2;
  knee: Vec2;
  hip: Vec2;
  shoulder: Vec2;
  headCenter: Vec2;
};

function offset(origin: Vec2, length: number, direction: Vec2): Vec2 {
  return { x: origin.x + length * direction.x, y: origin.y + length * direction.y };
}

export function forwardKinematics(model: BodyModel, angles: SagittalAngles): SagittalJoints {
  const { lengths } = model;
  const ankle = { x: 0, y: lengths.ankleHeight };
  const knee = offset(ankle, lengths.tibia, {
    x: Math.sin(angles.shinRad),
    y: Math.cos(angles.shinRad),
  });
  const hip = offset(knee, lengths.femur, {
    x: -Math.sin(angles.thighRad),
    y: Math.cos(angles.thighRad),
  });
  const shoulder = offset(hip, lengths.torso, {
    x: Math.sin(angles.torsoRad),
    y: Math.cos(angles.torsoRad),
  });
  const headTilt = angles.torsoRad * HEAD_TILT_TO_TORSO_RATIO;
  const headCenter = offset(
    shoulder,
    lengths.headNeck - HEAD_CENTER_BELOW_VERTEX_HEIGHT_FRACTION * model.height,
    { x: Math.sin(headTilt), y: Math.cos(headTilt) },
  );
  return { ankle, knee, hip, shoulder, headCenter };
}
