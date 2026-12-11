import { Group, Mesh, MeshStandardMaterial, type Object3D, SphereGeometry } from "three";
import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import { add, normalize, scale, subtract } from "../../biomechanics/kinematics/vector3";
import type { BodyModel } from "../../biomechanics/model/bodyModel";
import {
  type BoneShape,
  FEMUR_SHAPE,
  FOOT_SHAPE,
  FOREARM_SHAPE,
  HAND_SHAPE,
  HUMERUS_SHAPE,
  SPINE_SHAPE,
  TIBIA_SHAPE,
} from "../../constants/boneShapes";
import {
  BONE_COLOR,
  BONE_ROUGHNESS,
  HAND_LENGTH_FOREARM_FRACTION,
  HEAD_RADIUS_HEIGHT_FRACTION,
  SPHERE_HEIGHT_SEGMENTS,
  SPHERE_WIDTH_SEGMENTS,
} from "../../constants/skeleton";
import { createBoneGeometry } from "../geometry/boneGeometry";
import { type BoneGeometries, buildBone } from "../geometry/buildBone";
import { orientSegment } from "../geometry/orientSegment";
import type { LimbJoints, SkeletonPose } from "../landmarks/skeletonPose";

export const BONE_NAMES = [
  "femur",
  "tibia",
  "foot",
  "humerus",
  "forearm",
  "hand",
  "spine",
] as const;

export type BoneName = (typeof BONE_NAMES)[number];

export type BoneSegment = {
  name: BoneName;
  side: number;
  restLength: number;
  mesh: Object3D;
  ends(pose: SkeletonPose): [Vec3, Vec3];
};

type BoneDefinition = Omit<BoneSegment, "mesh"> & { shape: BoneShape };

function handTip(limb: LimbJoints, forearmLength: number): Vec3 {
  const direction = normalize(subtract(limb.wrist, limb.elbow));
  return add(limb.wrist, scale(direction, forearmLength * HAND_LENGTH_FOREARM_FRACTION));
}

function limbBones(model: BodyModel, side: number, index: number): BoneDefinition[] {
  const limb = (pose: SkeletonPose) => pose.limbs[index] as LimbJoints;
  const { lengths, foot } = model;
  const bones: Omit<BoneDefinition, "side">[] = [
    {
      name: "femur",
      shape: FEMUR_SHAPE,
      restLength: lengths.femur,
      ends: (pose) => [limb(pose).hip, limb(pose).knee],
    },
    {
      name: "tibia",
      shape: TIBIA_SHAPE,
      restLength: lengths.tibia,
      ends: (pose) => [limb(pose).knee, limb(pose).ankle],
    },
    {
      name: "foot",
      shape: FOOT_SHAPE,
      restLength: foot.toe - foot.heel,
      ends: (pose) => [limb(pose).heel, limb(pose).toe],
    },
    {
      name: "humerus",
      shape: HUMERUS_SHAPE,
      restLength: lengths.arm,
      ends: (pose) => [limb(pose).shoulder, limb(pose).elbow],
    },
    {
      name: "forearm",
      shape: FOREARM_SHAPE,
      restLength: lengths.forearm,
      ends: (pose) => [limb(pose).elbow, limb(pose).wrist],
    },
    {
      name: "hand",
      shape: HAND_SHAPE,
      restLength: lengths.forearm * HAND_LENGTH_FOREARM_FRACTION,
      ends: (pose) => [limb(pose).wrist, handTip(limb(pose), lengths.forearm)],
    },
  ];
  return bones.map((bone) => ({ ...bone, side }));
}

export class SkeletonRig {
  readonly group = new Group();
  readonly segments: BoneSegment[];
  readonly head: Mesh;

  constructor(model: BodyModel, sides: readonly number[]) {
    const material = new MeshStandardMaterial({ color: BONE_COLOR, roughness: BONE_ROUGHNESS });
    const geometries: BoneGeometries = {
      shaft: createBoneGeometry(),
      knob: new SphereGeometry(1, SPHERE_WIDTH_SEGMENTS, SPHERE_HEIGHT_SEGMENTS),
    };
    const definitions: BoneDefinition[] = [
      ...sides.flatMap((side, index) => limbBones(model, side, index)),
      {
        name: "spine",
        side: 0,
        shape: SPINE_SHAPE,
        restLength: model.lengths.torso,
        ends: (pose) => [pose.pelvisCenter, pose.shoulderCenter],
      },
    ];
    this.segments = definitions.map(({ shape, ...definition }) => {
      const mesh = buildBone(
        shape,
        { length: definition.restLength, height: model.height, side: definition.side },
        geometries,
        material,
      );
      mesh.name = definition.name;
      this.group.add(mesh);
      return { ...definition, mesh };
    });
    this.head = new Mesh(geometries.knob, material);
    this.head.scale.setScalar(HEAD_RADIUS_HEIGHT_FRACTION * model.height);
    this.head.castShadow = true;
    this.group.add(this.head);
  }

  update(pose: SkeletonPose): void {
    for (const segment of this.segments) {
      const [from, to] = segment.ends(pose);
      orientSegment(segment.mesh, from, to, segment.restLength);
    }
    this.head.position.set(pose.headCenter.x, pose.headCenter.y, pose.headCenter.z);
  }
}
