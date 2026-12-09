import { type BufferGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry } from "three";
import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import { add, normalize, scale, subtract } from "../../biomechanics/kinematics/vector3";
import type { BodyModel } from "../../biomechanics/model/bodyModel";
import {
  BONE_COLOR,
  BONE_RADIUS_HEIGHT_FRACTION,
  BONE_ROUGHNESS,
  HAND_LENGTH_FOREARM_FRACTION,
  HEAD_RADIUS_HEIGHT_FRACTION,
  SPHERE_HEIGHT_SEGMENTS,
  SPHERE_WIDTH_SEGMENTS,
} from "../../constants/skeleton";
import { createBoneGeometry } from "../geometry/boneGeometry";
import { placeBetween } from "../geometry/placeBetween";
import type { LimbJoints, SkeletonPose } from "../landmarks/skeletonPose";

export type BoneName = keyof typeof BONE_RADIUS_HEIGHT_FRACTION;

export type BoneSegment = {
  name: BoneName;
  side: number;
  mesh: Mesh;
  ends(pose: SkeletonPose): [Vec3, Vec3];
};

function handTip(limb: LimbJoints, forearmLength: number): Vec3 {
  const direction = normalize(subtract(limb.wrist, limb.elbow));
  return add(limb.wrist, scale(direction, forearmLength * HAND_LENGTH_FOREARM_FRACTION));
}

function limbBones(side: number, index: number, forearm: number) {
  const limb = (pose: SkeletonPose) => pose.limbs[index] as LimbJoints;
  const bones: [BoneName, (pose: SkeletonPose) => [Vec3, Vec3]][] = [
    ["femur", (pose) => [limb(pose).hip, limb(pose).knee]],
    ["tibia", (pose) => [limb(pose).knee, limb(pose).ankle]],
    ["foot", (pose) => [limb(pose).heel, limb(pose).toe]],
    ["humerus", (pose) => [limb(pose).shoulder, limb(pose).elbow]],
    ["forearm", (pose) => [limb(pose).elbow, limb(pose).wrist]],
    ["hand", (pose) => [limb(pose).wrist, handTip(limb(pose), forearm)]],
  ];
  return bones.map(([name, ends]) => ({ name, side, ends }));
}

export class SkeletonRig {
  readonly group = new Group();
  readonly segments: BoneSegment[];
  readonly head: Mesh;
  private readonly height: number;

  constructor(model: BodyModel, sides: readonly number[]) {
    this.height = model.height;
    const material = new MeshStandardMaterial({ color: BONE_COLOR, roughness: BONE_ROUGHNESS });
    const geometry: BufferGeometry = createBoneGeometry();
    const definitions = [
      ...sides.flatMap((side, index) => limbBones(side, index, model.lengths.forearm)),
      {
        name: "spine" as const,
        side: 0,
        ends: (pose: SkeletonPose): [Vec3, Vec3] => [pose.pelvisCenter, pose.shoulderCenter],
      },
    ];
    this.segments = definitions.map((definition) => {
      const mesh = new Mesh(geometry, material);
      mesh.castShadow = true;
      this.group.add(mesh);
      return { ...definition, mesh };
    });
    this.head = new Mesh(
      new SphereGeometry(1, SPHERE_WIDTH_SEGMENTS, SPHERE_HEIGHT_SEGMENTS),
      material,
    );
    this.head.scale.setScalar(HEAD_RADIUS_HEIGHT_FRACTION * model.height);
    this.head.castShadow = true;
    this.group.add(this.head);
  }

  update(pose: SkeletonPose): void {
    for (const segment of this.segments) {
      const [from, to] = segment.ends(pose);
      placeBetween(segment.mesh, from, to, BONE_RADIUS_HEIGHT_FRACTION[segment.name] * this.height);
    }
    this.head.position.set(pose.headCenter.x, pose.headCenter.y, pose.headCenter.z);
  }
}
