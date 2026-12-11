import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { forwardKinematics } from "../../src/biomechanics/kinematics/forwardKinematics";
import { buildModel } from "../../src/biomechanics/model/buildModel";
import { PRESETS } from "../../src/constants/presets";
import { MIN_TORSO_THIGH_CLEARANCE_DEG } from "../../src/constants/skeletonLayout";
import { orientSegment } from "../../src/scene/geometry/orientSegment";
import {
  BODY_SIDES,
  skeletonPose,
  torsoThighClearanceDeg,
} from "../../src/scene/landmarks/skeletonPose";
import { SkeletonRig } from "../../src/scene/rig/SkeletonRig";
import {
  ANATOMICAL_PARTS,
  ANIMATION_MAX_ANGLES,
  ANIMATION_STEPS,
  ARM_PRECISION_DIGITS,
  BROKEN_LOW_BAR_ANGLES,
  FRONT_BAR_HANDS,
  JOINT_PRECISION_DIGITS,
  LIMIT_POSE_ANGLES,
  LOW_BAR_HANDS,
  MIRROR_POSES,
  POSITION_PRECISION_DIGITS,
  SQUAT_LIKE_ANGLES,
  ZERO_LENGTH_POINT,
  ZERO_LENGTH_REST,
} from "../constants/skeleton";

function tip(rig: SkeletonRig, index: number): Vector3 {
  const segment = rig.segments[index];
  if (!segment) {
    throw new Error("missing segment");
  }
  segment.mesh.updateMatrixWorld();
  return new Vector3(0, segment.restLength, 0).applyMatrix4(segment.mesh.matrixWorld);
}

function part(rig: SkeletonRig, bone: string, side: number, name: string): Vector3 {
  const segment = rig.segments.find((item) => item.name === bone && item.side === side);
  const mesh = segment?.mesh.getObjectByName(name);
  if (!mesh) {
    throw new Error(`missing ${bone}.${name}`);
  }
  mesh.updateWorldMatrix(true, false);
  return new Vector3().setFromMatrixPosition(mesh.matrixWorld);
}

function expectClose(
  actual: { x: number; y: number; z: number },
  expected: { x: number; y: number; z: number },
) {
  expect(actual.x).toBeCloseTo(expected.x, JOINT_PRECISION_DIGITS);
  expect(actual.y).toBeCloseTo(expected.y, JOINT_PRECISION_DIGITS);
  expect(actual.z).toBeCloseTo(expected.z, JOINT_PRECISION_DIGITS);
}

function lengthOf(rig: SkeletonRig, name: string, side: number): number {
  const index = rig.segments.findIndex((item) => item.name === name && item.side === side);
  const segment = rig.segments[index];
  if (!segment) {
    return Number.NaN;
  }
  return tip(rig, index).distanceTo(segment.mesh.position);
}

describe("E-02 Esqueleto procedural", () => {
  it("[E-02.1][feliz] con una postura de sentadilla los huesos siguen las articulaciones del motor", () => {
    const model = buildModel(PRESETS.longFemur);
    const pose = skeletonPose(model, SQUAT_LIKE_ANGLES, "lowBar", LOW_BAR_HANDS);
    const rig = new SkeletonRig(model, BODY_SIDES);
    rig.update(pose);
    const joints = forwardKinematics(model, SQUAT_LIKE_ANGLES);
    rig.segments.forEach((segment, index) => {
      const [from, to] = segment.ends(pose);
      expectClose(segment.mesh.position, from);
      expectClose(tip(rig, index), to);
    });
    for (const limb of pose.limbs) {
      expectClose(limb.knee, { ...joints.knee, z: limb.knee.z });
      expectClose(limb.hip, { ...joints.hip, z: limb.hip.z });
      expectClose(limb.shoulder, { ...joints.shoulder, z: limb.shoulder.z });
    }
    expectClose(rig.head.position, { ...joints.headCenter, z: 0 });
  });

  it("[E-02.1][triste] un hueso entre dos puntos iguales no da NaN ni mira a cualquier lado", () => {
    const rig = new SkeletonRig(buildModel(PRESETS.average), BODY_SIDES);
    const mesh = rig.segments[0]?.mesh;
    if (!mesh) {
      throw new Error("missing segment");
    }
    const point = ZERO_LENGTH_POINT;
    orientSegment(mesh, point, point, ZERO_LENGTH_REST);
    expectClose(mesh.position, point);
    expect(mesh.scale.y).toBe(0);
    expect(Number.isFinite(mesh.quaternion.x + mesh.quaternion.w)).toBe(true);
  });

  it("[E-02.2][feliz] los huesos no cambian de largo durante la animación", () => {
    const model = buildModel(PRESETS.average);
    const rig = new SkeletonRig(model, BODY_SIDES);
    for (let step = 0; step <= ANIMATION_STEPS; step += 1) {
      const t = step / ANIMATION_STEPS;
      rig.update(
        skeletonPose(
          model,
          {
            shinRad: ANIMATION_MAX_ANGLES.shinRad * t,
            thighRad: ANIMATION_MAX_ANGLES.thighRad * t,
            torsoRad: ANIMATION_MAX_ANGLES.torsoRad * t,
          },
          "lowBar",
          LOW_BAR_HANDS,
        ),
      );
      for (const side of BODY_SIDES) {
        expect(lengthOf(rig, "femur", side)).toBeCloseTo(
          model.lengths.femur,
          POSITION_PRECISION_DIGITS,
        );
        expect(lengthOf(rig, "tibia", side)).toBeCloseTo(
          model.lengths.tibia,
          POSITION_PRECISION_DIGITS,
        );
        expect(lengthOf(rig, "humerus", side)).toBeCloseTo(model.lengths.arm, ARM_PRECISION_DIGITS);
        expect(lengthOf(rig, "forearm", side)).toBeCloseTo(
          model.lengths.forearm,
          ARM_PRECISION_DIGITS,
        );
      }
    }
  });

  it("[E-02.2][triste] el largo sale del modelo: el fémur largo es más largo que el corto en la misma postura", () => {
    const longRig = new SkeletonRig(buildModel(PRESETS.longFemur), BODY_SIDES);
    const shortRig = new SkeletonRig(buildModel(PRESETS.shortFemur), BODY_SIDES);
    longRig.update(skeletonPose(buildModel(PRESETS.longFemur), SQUAT_LIKE_ANGLES, "hanging", null));
    shortRig.update(
      skeletonPose(buildModel(PRESETS.shortFemur), SQUAT_LIKE_ANGLES, "hanging", null),
    );
    expect(lengthOf(longRig, "femur", 1)).toBeGreaterThan(lengthOf(shortRig, "femur", 1));
  });

  it("[E-02.3][feliz] el esqueleto tiene los dos lados del cuerpo, en espejo", () => {
    const model = buildModel(PRESETS.average);
    const pose = skeletonPose(model, SQUAT_LIKE_ANGLES, "lowBar", LOW_BAR_HANDS);
    const [right, left] = pose.limbs;
    if (!right || !left) {
      throw new Error("missing side");
    }
    for (const joint of ["ankle", "knee", "hip", "shoulder", "elbow", "wrist"] as const) {
      expect(right[joint].z).toBeGreaterThan(0);
      expect(left[joint].z).toBeCloseTo(-right[joint].z, POSITION_PRECISION_DIGITS);
      expect(left[joint].x).toBeCloseTo(right[joint].x, POSITION_PRECISION_DIGITS);
    }
    const rig = new SkeletonRig(model, BODY_SIDES);
    for (const name of ["femur", "tibia", "foot", "humerus", "forearm", "hand"] as const) {
      expect(rig.segments.filter((segment) => segment.name === name)).toHaveLength(2);
    }
  });

  it("[E-02.3][triste] con barra frontal y los brazos adelante cada codo sigue de su lado", () => {
    const pose = skeletonPose(
      buildModel(PRESETS.average),
      SQUAT_LIKE_ANGLES,
      "frontBar",
      FRONT_BAR_HANDS,
    );
    for (const limb of pose.limbs) {
      expect(Math.sign(limb.elbow.z)).toBe(limb.side);
      expect(Math.sign(limb.wrist.z)).toBe(limb.side);
    }
  });

  it("[E-02.4][feliz] en el tope de flexión de cadera el torso no se cruza con el muslo", () => {
    for (const preset of [PRESETS.longFemur, PRESETS.shortFemur, PRESETS.average]) {
      expect(torsoThighClearanceDeg(buildModel(preset), LIMIT_POSE_ANGLES)).toBeGreaterThanOrEqual(
        MIN_TORSO_THIGH_CLEARANCE_DEG,
      );
    }
  });

  it("[E-02.4][triste] la postura vieja de barra baja con fémur largo (176° de cadera) se detecta como cruce", () => {
    expect(
      torsoThighClearanceDeg(buildModel(PRESETS.longFemur), BROKEN_LOW_BAR_ANGLES),
    ).toBeLessThan(MIN_TORSO_THIGH_CLEARANCE_DEG);
  });

  it("[E-02.5][feliz] cada hueso tiene sus partes anatómicas y la cabeza del fémur queda en la cadera", () => {
    const model = buildModel(PRESETS.longFemur);
    const pose = skeletonPose(model, SQUAT_LIKE_ANGLES, "lowBar", LOW_BAR_HANDS);
    const rig = new SkeletonRig(model, BODY_SIDES);
    rig.update(pose);
    for (const limb of pose.limbs) {
      for (const [bone, names] of Object.entries(ANATOMICAL_PARTS)) {
        for (const name of names) {
          expect(part(rig, bone, limb.side, name)).toBeInstanceOf(Vector3);
        }
      }
      expectClose(part(rig, "femur", limb.side, "femoralHead"), limb.hip);
    }
  });

  it("[E-02.5][triste] en los dos lados y también en sentadilla el peroné queda afuera y la rótula adelante", () => {
    const model = buildModel(PRESETS.average);
    const rig = new SkeletonRig(model, BODY_SIDES);
    for (const angles of MIRROR_POSES) {
      const pose = skeletonPose(model, angles, "hanging", null);
      rig.update(pose);
      for (const limb of pose.limbs) {
        const fibula = part(rig, "tibia", limb.side, "fibularShaft");
        const tibia = part(rig, "tibia", limb.side, "tibialShaft");
        expect(Math.abs(fibula.z)).toBeGreaterThan(Math.abs(tibia.z));
        const thigh = new Vector3(
          limb.knee.x - limb.hip.x,
          limb.knee.y - limb.hip.y,
          0,
        ).normalize();
        const front = new Vector3(-thigh.y, thigh.x, 0);
        const patella = part(rig, "femur", limb.side, "patella");
        const condyle = part(rig, "femur", limb.side, "lateralCondyle");
        expect(patella.clone().sub(condyle).dot(front)).toBeGreaterThan(0);
      }
    }
  });
});
