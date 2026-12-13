import { DoubleSide, Group, MeshStandardMaterial, type Object3D, SphereGeometry } from "three";
import type { Vec3 } from "../../biomechanics/kinematics/vector3";
import { add, normalize, scale, subtract } from "../../biomechanics/kinematics/vector3";
import type { BodyModel } from "../../biomechanics/model/bodyModel";
import { ACTOR_COLORS } from "../../constants/actorColors";
import {
  type BoneShape,
  FEMUR_SHAPE,
  FOOT_SHAPE,
  FOREARM_SHAPE,
  HAND_SHAPE,
  HUMERUS_SHAPE,
  TIBIA_SHAPE,
} from "../../constants/boneShapes";
import {
  BONE_COLOR,
  BONE_ROUGHNESS,
  HAND_LENGTH_FOREARM_FRACTION,
  SPHERE_HEIGHT_SEGMENTS,
  SPHERE_WIDTH_SEGMENTS,
} from "../../constants/skeleton";
import { createBoneGeometry } from "../geometry/boneGeometry";
import { type BoneGeometries, buildBone } from "../geometry/buildBone";
import { orientSegment } from "../geometry/orientSegment";
import type { LimbJoints, SkeletonPose } from "../landmarks/skeletonPose";
import { createPelvisPart } from "./parts/pelvisPart";
import type { RigMaterials, RigPart } from "./parts/rigPart";
import { createShoulderGirdlePart } from "./parts/shoulderGirdlePart";
import { createSkullPart } from "./parts/skullPart";
import { createSpinePart } from "./parts/spinePart";
import { createThoraxPart } from "./parts/thoraxPart";

export const BONE_NAMES = ["femur", "tibia", "foot", "humerus", "forearm", "hand"] as const;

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
  readonly parts: RigPart[];
  readonly head: Object3D;
  readonly materials: RigMaterials;

  constructor(model: BodyModel, sides: readonly number[], landmarkColor: number = ACTOR_COLORS.a) {
    const bone = new MeshStandardMaterial({ color: BONE_COLOR, roughness: BONE_ROUGHNESS });
    this.materials = {
      bone,
      blade: new MeshStandardMaterial({
        color: BONE_COLOR,
        roughness: BONE_ROUGHNESS,
        side: DoubleSide,
      }),
      landmark: new MeshStandardMaterial({ color: landmarkColor, roughness: BONE_ROUGHNESS }),
    };
    const geometries: BoneGeometries = {
      shaft: createBoneGeometry(),
      knob: new SphereGeometry(1, SPHERE_WIDTH_SEGMENTS, SPHERE_HEIGHT_SEGMENTS),
    };
    const definitions = sides.flatMap((side, index) => limbBones(model, side, index));
    this.segments = definitions.map(({ shape, ...definition }) => {
      const mesh = buildBone(
        shape,
        { length: definition.restLength, height: model.height, side: definition.side },
        geometries,
        this.materials.bone,
      );
      mesh.name = definition.name;
      this.group.add(mesh);
      return { ...definition, mesh };
    });
    const skull = createSkullPart(model, geometries, this.materials);
    this.parts = [
      createPelvisPart(model, sides, geometries, this.materials),
      createSpinePart(model, geometries, this.materials),
      createThoraxPart(model, geometries, this.materials),
      createShoulderGirdlePart(model, sides, geometries, this.materials),
      skull,
    ];
    this.head = skull.object;
    for (const part of this.parts) {
      this.group.add(part.object);
    }
  }

  setOpacity(opacity: number): void {
    const translucent = opacity < 1;
    for (const material of Object.values(this.materials)) {
      material.transparent = translucent;
      material.opacity = opacity;
      material.depthWrite = !translucent;
      material.needsUpdate = true;
    }
  }

  update(pose: SkeletonPose): void {
    for (const segment of this.segments) {
      const [from, to] = segment.ends(pose);
      orientSegment(segment.mesh, from, to, segment.restLength);
    }
    for (const part of this.parts) {
      part.update(pose);
    }
  }
}
