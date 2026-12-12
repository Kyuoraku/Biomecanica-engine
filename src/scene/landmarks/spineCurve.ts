import { add, dot, scale, subtract, type Vec3 } from "../../biomechanics/kinematics/vector3";
import type { BodyModel } from "../../biomechanics/model/bodyModel";
import {
  CERVICAL_LORDOSIS_HEIGHT_FRACTION,
  CERVICOTHORACIC_ABOVE_SHOULDER_HEIGHT_FRACTION,
  CERVICOTHORACIC_FORWARD_HEIGHT_FRACTION,
  KYPHOSIS_HEIGHT_FRACTION,
  LORDOSIS_BASE_HEIGHT_FRACTION,
  LORDOSIS_PER_RAD_HEIGHT_FRACTION,
  SACRUM_TOP_POINT,
  SKULL_BASE_OFFSET,
  SPINE_REGIONS,
  THORACOLUMBAR_POINT,
  VERTEBRA_GAP_FRACTION,
} from "../../constants/axialSkeleton";
import { curvePoint, type QuadraticCurve } from "./quadraticCurve";
import { frameForward, frameOffset, framePoint } from "./sagittalFrame";
import type { SkeletonPose } from "./skeletonPose";

export type Vertebra = {
  region: string;
  from: Vec3;
  to: Vec3;
  radius: number;
};

export type SpineCurve = {
  curves: readonly [QuadraticCurve, QuadraticCurve, QuadraticCurve];
  vertebrae: Vertebra[];
  lumbarLordosis: number;
};

function midpoint(a: Vec3, b: Vec3): Vec3 {
  return scale(add(a, b), 0.5);
}

function bowed(start: Vec3, end: Vec3, forward: Vec3, depth: number): QuadraticCurve {
  return [start, add(midpoint(start, end), scale(forward, depth)), end];
}

export function spineCurve(model: BodyModel, pose: SkeletonPose): SpineCurve {
  const { height } = model;
  const forward = frameForward(pose.torsoFrame);
  const sacrum = framePoint(pose.pelvisFrame, SACRUM_TOP_POINT, height);
  const thoracolumbar = framePoint(pose.torsoFrame, THORACOLUMBAR_POINT, height);
  const cervicothoracic = frameOffset(
    pose.torsoFrame,
    CERVICOTHORACIC_FORWARD_HEIGHT_FRACTION * height,
    model.lengths.torso + CERVICOTHORACIC_ABOVE_SHOULDER_HEIGHT_FRACTION * height,
    0,
  );
  const [skullForward, skullUp] = SKULL_BASE_OFFSET;
  const skullBase = add(pose.headCenter, {
    x: skullForward * height,
    y: skullUp * height,
    z: 0,
  });
  const lordosis =
    (LORDOSIS_BASE_HEIGHT_FRACTION + LORDOSIS_PER_RAD_HEIGHT_FRACTION * pose.pelvicTiltRad) *
    height;
  const curves = [
    bowed(sacrum, thoracolumbar, forward, lordosis),
    bowed(thoracolumbar, cervicothoracic, forward, KYPHOSIS_HEIGHT_FRACTION * height),
    bowed(cervicothoracic, skullBase, forward, CERVICAL_LORDOSIS_HEIGHT_FRACTION * height),
  ] as const;
  const [lumbar, thoracic, cervical] = SPINE_REGIONS;
  const regions = [
    { region: lumbar, curve: curves[0] },
    { region: thoracic, curve: curves[1] },
    { region: cervical, curve: curves[2] },
  ];
  const vertebrae = regions.flatMap(({ region, curve }) =>
    Array.from({ length: region.vertebrae }, (_, item) => ({
      region: region.name,
      from: curvePoint(curve, (item + VERTEBRA_GAP_FRACTION) / region.vertebrae),
      to: curvePoint(curve, (item + 1 - VERTEBRA_GAP_FRACTION) / region.vertebrae),
      radius: region.radius * height,
    })),
  );
  const lumbarMiddle = curvePoint(curves[0], 0.5);
  return {
    curves,
    vertebrae,
    lumbarLordosis: dot(subtract(lumbarMiddle, midpoint(sacrum, thoracolumbar)), forward),
  };
}
