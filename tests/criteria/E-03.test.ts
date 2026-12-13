import { type Material, type Mesh, MeshStandardMaterial, type Object3D, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import type { BodyModel } from "../../src/biomechanics/model/bodyModel";
import { buildModel } from "../../src/biomechanics/model/buildModel";
import type { Pose } from "../../src/biomechanics/solvers/poseSolver";
import { ACTOR_COLORS } from "../../src/constants/actorColors";
import { ASIS_POINT, PSIS_POINT } from "../../src/constants/axialSkeleton";
import type { ExerciseId } from "../../src/constants/exercises";
import { PRESETS } from "../../src/constants/presets";
import { createActor } from "../../src/scene/actors/createActor";
import { createExercisePoser } from "../../src/scene/actors/exercisePose";
import { framePoint } from "../../src/scene/landmarks/sagittalFrame";
import { scapulaLandmarks } from "../../src/scene/landmarks/scapulaLandmarks";
import { type SkeletonPose, skeletonPose } from "../../src/scene/landmarks/skeletonPose";
import { spineCurve } from "../../src/scene/landmarks/spineCurve";
import {
  ANGLE_PRECISION_DIGITS,
  POSITION_PRECISION_DIGITS,
  PROGRESS_SAMPLES,
  SCAPULA_SAMPLE_PROGRESS,
} from "../constants/axialSkeleton";

function solved(model: BodyModel, exercise: ExerciseId, progress: number) {
  const poser = createExercisePoser(model, exercise);
  const pose = poser.poseAt(progress);
  return { pose, grip: poser.grip, skeleton: skeletonOf(model, pose, poser.grip) };
}

function skeletonOf(
  model: BodyModel,
  pose: Pose,
  grip: ReturnType<typeof createExercisePoser>["grip"],
): SkeletonPose {
  return skeletonPose(model, pose.angles, grip, pose.bar, {
    pelvicTiltRad: pose.angles.pelvicTiltRad,
    scapula: pose.scapula,
  });
}

function worldPositions(root: Object3D, name: string): Vector3[] {
  root.updateMatrixWorld(true);
  const found: Vector3[] = [];
  root.traverse((child) => {
    if (child.name === name) {
      found.push(new Vector3().setFromMatrixPosition(child.matrixWorld));
    }
  });
  return found;
}

function colorOf(root: Object3D, name: string): number {
  const mesh = root.getObjectByName(name) as Mesh | undefined;
  const material = mesh?.material as Material | undefined;
  if (!(material instanceof MeshStandardMaterial)) {
    throw new Error(`missing ${name}`);
  }
  return material.color.getHex();
}

function expectNear(
  actual: { x: number; y: number; z: number },
  expected: { x: number; y: number; z: number },
) {
  expect(actual.x).toBeCloseTo(expected.x, POSITION_PRECISION_DIGITS);
  expect(actual.y).toBeCloseTo(expected.y, POSITION_PRECISION_DIGITS);
  expect(actual.z).toBeCloseTo(expected.z, POSITION_PRECISION_DIGITS);
}

describe("E-03 Pelvis, columna, tórax y cráneo", () => {
  it("[E-03.1][feliz] la pelvis rota con la inclinación pélvica y las EIAS/EIPS se ven con el color del modelo", () => {
    const model = buildModel(PRESETS.average);
    for (const [slot, color] of Object.entries(ACTOR_COLORS)) {
      const actor = createActor(model, color);
      expect(colorOf(actor.rig.group, "asis"), slot).toBe(color);
      expect(colorOf(actor.rig.group, "psis"), slot).toBe(color);
    }
    const actor = createActor(model, ACTOR_COLORS.a);
    const pelvis = actor.rig.group.getObjectByName("pelvis");
    if (!pelvis) {
      throw new Error("missing pelvis");
    }
    const asisHeights = PROGRESS_SAMPLES.map((progress) => {
      const { pose, grip, skeleton } = solved(model, "pelvicTilt", progress);
      actor.pose(pose, grip);
      expect(-pelvis.rotation.z).toBeCloseTo(
        pose.angles.torsoRad + pose.angles.pelvicTiltRad,
        ANGLE_PRECISION_DIGITS,
      );
      const asis = worldPositions(actor.rig.group, "asis");
      const psis = worldPositions(actor.rig.group, "psis");
      asis.forEach((point, index) => {
        const side = index === 0 ? 1 : -1;
        expectNear(point, framePoint(skeleton.pelvisFrame, ASIS_POINT, model.height, side));
      });
      psis.forEach((point, index) => {
        const side = index === 0 ? 1 : -1;
        expectNear(point, framePoint(skeleton.pelvisFrame, PSIS_POINT, model.height, side));
      });
      return asis[0]?.y ?? Number.NaN;
    });
    asisHeights.slice(1).forEach((height, index) => {
      expect(height).toBeGreaterThan(asisHeights[index] ?? Number.NaN);
    });
  });

  it("[E-03.1][triste] la pelvis rota sobre las cabezas femorales y el resto del hueso no toma el color del modelo", () => {
    const model = buildModel(PRESETS.average);
    const actor = createActor(model, ACTOR_COLORS.b);
    expect(colorOf(actor.rig.group, "ilium")).not.toBe(ACTOR_COLORS.b);
    expect(colorOf(actor.rig.group, "sacrum")).not.toBe(ACTOR_COLORS.b);
    const sockets = PROGRESS_SAMPLES.map((progress) => {
      const { pose, grip } = solved(model, "pelvicTilt", progress);
      actor.pose(pose, grip);
      return worldPositions(actor.rig.group, "acetabulum");
    });
    const [first] = sockets;
    for (const pair of sockets) {
      pair.forEach((socket, index) => {
        const reference = first?.[index];
        if (!reference) {
          throw new Error("missing acetabulum");
        }
        expectNear(socket, reference);
      });
    }
  });

  it("[E-03.2][feliz] la lordosis lumbar aumenta con anteversión y se aplana con retroversión", () => {
    for (const preset of [PRESETS.average, PRESETS.anteversion]) {
      const model = buildModel(preset);
      const lordosis = PROGRESS_SAMPLES.map(
        (progress) =>
          spineCurve(model, solved(model, "pelvicTilt", progress).skeleton).lumbarLordosis,
      );
      lordosis.slice(1).forEach((value, index) => {
        expect(value).toBeLessThan(lordosis[index] ?? Number.NaN);
      });
      expect(lordosis[0]).toBeGreaterThan(0);
    }
    const average = buildModel(PRESETS.average);
    const anteverted = buildModel(PRESETS.anteversion);
    expect(
      spineCurve(anteverted, solved(anteverted, "pelvicTilt", 0.5).skeleton).lumbarLordosis,
    ).toBeGreaterThan(
      spineCurve(average, solved(average, "pelvicTilt", 0.5).skeleton).lumbarLordosis,
    );
  });

  it("[E-03.2][triste] la retroversión al fondo de la sentadilla aplana la lumbar sin tocar la curva dorsal", () => {
    const model = buildModel(PRESETS.longFemur);
    const top = solved(model, "squatLow", 0);
    const bottom = solved(model, "squatLow", 1);
    expect(bottom.pose.compensationRad).toBeGreaterThan(0);
    const topSpine = spineCurve(model, top.skeleton);
    const bottomSpine = spineCurve(model, bottom.skeleton);
    expect(bottomSpine.lumbarLordosis).toBeLessThan(topSpine.lumbarLordosis);
    const bow = (spine: typeof topSpine) => {
      const [start, control, end] = spine.curves[1];
      return Math.hypot(control.x - (start.x + end.x) / 2, control.y - (start.y + end.y) / 2);
    };
    expect(bow(bottomSpine)).toBeCloseTo(bow(topSpine), POSITION_PRECISION_DIGITS);
    expect(topSpine.vertebrae).toHaveLength(24);
  });

  it("[E-03.3][feliz] las escápulas se mueven según el estado escapular", () => {
    const model = buildModel(PRESETS.average);
    const [protracted, retracted] = SCAPULA_SAMPLE_PROGRESS.map((progress) => {
      const { pose, skeleton } = solved(model, "scapulaRetraction", progress);
      return { pose, landmarks: scapulaLandmarks(model, skeleton, 1) };
    });
    if (!protracted || !retracted) {
      throw new Error("missing scapula");
    }
    for (const { pose, landmarks } of [protracted, retracted]) {
      expect(landmarks.spineRoot.z).toBeCloseTo(
        pose.scapula.medialDistance,
        POSITION_PRECISION_DIGITS,
      );
    }
    expect(protracted.landmarks.spineRoot.z).toBeGreaterThan(retracted.landmarks.spineRoot.z);
    expect(protracted.landmarks.acromion.x).toBeGreaterThan(retracted.landmarks.acromion.x);
    const [depressed, elevated] = SCAPULA_SAMPLE_PROGRESS.map((progress) => {
      const { pose, skeleton } = solved(model, "scapulaElevation", progress);
      return { pose, skeleton, landmarks: scapulaLandmarks(model, skeleton, 1) };
    });
    if (!depressed || !elevated) {
      throw new Error("missing scapula");
    }
    const lift = elevated.pose.scapula.vertical - depressed.pose.scapula.vertical;
    expect(lift).toBeGreaterThan(0);
    expect(elevated.landmarks.acromion.y - depressed.landmarks.acromion.y).toBeCloseTo(
      lift,
      POSITION_PRECISION_DIGITS,
    );
    const actor = createActor(model, ACTOR_COLORS.a);
    actor.pose(elevated.pose, "hanging");
    const blade = actor.rig.group.getObjectByName("scapula") as Mesh;
    const positions = blade.geometry.getAttribute("position");
    const [firstOutline] = elevated.landmarks.outline;
    expect(positions.getY(0)).toBeCloseTo(firstOutline?.y ?? Number.NaN, 5);
  });

  it("[E-03.3][triste] sin cambio de estado escapular las escápulas no se mueven y los modos no se mezclan", () => {
    const model = buildModel(PRESETS.average);
    const top = solved(model, "squatHigh", 0);
    const bottom = solved(model, "squatHigh", 1);
    expect(bottom.pose.scapula).toEqual(top.pose.scapula);
    const neutral = scapulaLandmarks(model, top.skeleton, 1);
    expect(neutral.spineRoot.z).toBeCloseTo(
      top.pose.scapula.medialDistance,
      POSITION_PRECISION_DIGITS,
    );
    const retractionHeights = PROGRESS_SAMPLES.map(
      (progress) =>
        scapulaLandmarks(model, solved(model, "scapulaRetraction", progress).skeleton, 1).acromion
          .y,
    );
    for (const height of retractionHeights) {
      expect(height).toBeCloseTo(retractionHeights[0] ?? Number.NaN, POSITION_PRECISION_DIGITS);
    }
    const elevationWidths = PROGRESS_SAMPLES.map(
      (progress) =>
        scapulaLandmarks(model, solved(model, "scapulaElevation", progress).skeleton, 1).spineRoot
          .z,
    );
    for (const width of elevationWidths) {
      expect(width).toBeCloseTo(elevationWidths[0] ?? Number.NaN, POSITION_PRECISION_DIGITS);
    }
  });
});
