import {
  BufferGeometry,
  Group,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  Vector3,
} from "three";
import type { Vec2 } from "../../biomechanics/kinematics/vector";
import type { BodyModel } from "../../biomechanics/model/bodyModel";
import type { Pose } from "../../biomechanics/solvers/poseSolver";
import type { ExerciseSolver } from "../../constants/exercises";
import {
  CENTER_OF_MASS_DARK_COLOR,
  CENTER_OF_MASS_LIGHT_COLOR,
  CENTER_OF_MASS_RADIUS_M,
  CENTER_OF_MASS_RINGS,
  CENTER_OF_MASS_SEGMENTS,
  KNEE_MOMENT_ARM_OPACITY,
  MIDFOOT_DASH_M,
  MIDFOOT_GAP_M,
  MIDFOOT_LINE_HEIGHT_FRACTION,
  type VisualAids,
} from "../../constants/visualAids";
import { createBarbell } from "./createBarbell";

export type ActorOverlays = {
  readonly object: Group;
  readonly midfoot: Line;
  readonly centerOfMass: Group;
  readonly hipMomentArm: Line;
  readonly kneeMomentArm: Line;
  readonly trajectory: Line;
  readonly barbell: ReturnType<typeof createBarbell>;
  update(pose: Pose, aids: VisualAids): void;
};

type OverlaySetup = {
  model: BodyModel;
  color: number;
  kind: ExerciseSolver["kind"];
  loadFraction: number;
  path: readonly Vec2[];
};

function segment(color: number, opacity: number, name: string): Line {
  const line = new Line(
    new BufferGeometry().setFromPoints([new Vector3(), new Vector3()]),
    new LineBasicMaterial({ color, transparent: opacity < 1, opacity }),
  );
  line.name = name;
  return line;
}

function centerOfMassMarker(): Group {
  const marker = new Group();
  marker.name = "centerOfMass";
  for (const [color, start] of [
    [CENTER_OF_MASS_DARK_COLOR, 0],
    [CENTER_OF_MASS_LIGHT_COLOR, Math.PI],
  ] as const) {
    marker.add(
      new Mesh(
        new SphereGeometry(
          CENTER_OF_MASS_RADIUS_M,
          CENTER_OF_MASS_SEGMENTS,
          CENTER_OF_MASS_RINGS,
          start,
          Math.PI,
        ),
        new MeshBasicMaterial({ color }),
      ),
    );
  }
  return marker;
}

function placeSegment(line: Line, from: Vec2, to: Vec2): void {
  line.geometry.setFromPoints([new Vector3(from.x, from.y, 0), new Vector3(to.x, to.y, 0)]);
}

export function createActorOverlays({
  model,
  color,
  kind,
  loadFraction,
  path,
}: OverlaySetup): ActorOverlays {
  const object = new Group();
  object.name = "overlays";
  const midfootX = model.foot.midfoot;
  const midfoot = new Line(
    new BufferGeometry().setFromPoints([
      new Vector3(midfootX, 0, 0),
      new Vector3(midfootX, model.height * MIDFOOT_LINE_HEIGHT_FRACTION, 0),
    ]),
    new LineDashedMaterial({ color, dashSize: MIDFOOT_DASH_M, gapSize: MIDFOOT_GAP_M }),
  );
  midfoot.name = "midfootLine";
  midfoot.computeLineDistances();
  const centerOfMass = centerOfMassMarker();
  const hipMomentArm = segment(color, 1, "hipMomentArm");
  const kneeMomentArm = segment(color, KNEE_MOMENT_ARM_OPACITY, "kneeMomentArm");
  const trajectory = new Line(
    new BufferGeometry().setFromPoints(path.map((point) => new Vector3(point.x, point.y, 0))),
    new LineBasicMaterial({ color }),
  );
  trajectory.name = "trajectory";
  const barbell = createBarbell(loadFraction);
  object.add(midfoot, centerOfMass, hipMomentArm, kneeMomentArm, trajectory, barbell.object);
  const sagittal = kind === "squat" || kind === "hinge";
  const balanced = kind !== "scapula";
  return {
    object,
    midfoot,
    centerOfMass,
    hipMomentArm,
    kneeMomentArm,
    trajectory,
    barbell,
    update(pose, aids) {
      midfoot.visible = aids.midfoot && balanced;
      centerOfMass.visible = aids.centerOfMass && balanced;
      centerOfMass.position.set(pose.centerOfMass.x, pose.centerOfMass.y, 0);
      const arms = aids.momentArms && sagittal;
      hipMomentArm.visible = arms;
      kneeMomentArm.visible = arms;
      if (arms) {
        const { hip, knee } = pose.joints;
        placeSegment(hipMomentArm, { x: midfootX, y: hip.y }, hip);
        placeSegment(kneeMomentArm, { x: midfootX, y: knee.y }, knee);
      }
      trajectory.visible = aids.trajectory && sagittal;
      barbell.update(pose.bar, aids.opaquePlates);
    },
  };
}
