import { add } from "../../biomechanics/kinematics/vector3";
import { buildModel } from "../../biomechanics/model/buildModel";
import { ACTOR_COLORS } from "../../constants/actorColors";
import {
  LAYOUT_AXIS,
  OVERLAID_ACTOR_OPACITY,
  SIDE_BY_SIDE_LOADED_MIN_FRAMED_ASPECT,
  SIDE_BY_SIDE_MIN_FRAMED_ASPECT,
} from "../../constants/actorLayout";
import type { CameraViewId } from "../../constants/cameraViews";
import { PRESETS, type PresetId } from "../../constants/presets";
import { TRAJECTORY_SAMPLES, type VisualAids } from "../../constants/visualAids";
import type { SceneConfig } from "../../url/sceneConfig";
import type { ActorLabel } from "../hud/projectLabels";
import { sceneLabels } from "../hud/sceneLabels";
import { actorOffsets } from "../layout/actorLayout";
import { type ActorOverlays, createActorOverlays } from "../overlays/createActorOverlays";
import { type Actor, createActor } from "./createActor";
import { createExercisePoser, type ExercisePoser } from "./exercisePose";

export type CastMember = { actor: Actor; poser: ExercisePoser; overlays: ActorOverlays };

export type Cast = {
  members: CastMember[];
  framedAspect(view: CameraViewId): number;
  showProgress(progress: number): void;
  arrange(view: CameraViewId): void;
  setAids(aids: VisualAids): void;
  labels(): ActorLabel[];
};

function trajectoryOf(poser: ExercisePoser) {
  return Array.from({ length: TRAJECTORY_SAMPLES + 1 }, (_, index) => {
    const pose = poser.poseAt(index / TRAJECTORY_SAMPLES);
    return pose.bar ?? pose.joints.hip;
  });
}

function member(preset: PresetId, color: number, config: SceneConfig): CastMember {
  const model = buildModel(PRESETS[preset]);
  const actor = createActor(model, color);
  const poser = createExercisePoser(model, config.exercise, config);
  const overlays = createActorOverlays({
    model,
    color,
    kind: poser.kind,
    loadFraction: poser.loadFraction,
    path: trajectoryOf(poser),
  });
  return { actor, poser, overlays };
}

export function createCast(config: SceneConfig): Cast {
  const members = [member(config.modelA, ACTOR_COLORS.a, config)];
  if (config.modelB) {
    members.push(member(config.modelB, ACTOR_COLORS.b, config));
  }
  const loaded = members.some(({ poser }) => poser.poseAt(0).bar !== null);
  const arrange = (view: CameraViewId) => {
    const offsets = actorOffsets(
      members.map(({ actor }) => actor.model.foot.midfoot),
      view,
      config.sideBySide,
      loaded,
    );
    members.forEach(({ actor, overlays }, index) => {
      const overlaid = index > 0 && !config.sideBySide;
      const offset = offsets[index] ?? { x: 0, y: 0, z: 0 };
      actor.place(offset, overlaid ? OVERLAID_ACTOR_OPACITY : 1);
      overlays.object.position.set(offset.x, offset.y, offset.z);
    });
  };
  arrange(config.view);
  let aids = config.aids;
  let poses = members.map(({ poser }) => poser.poseAt(config.progress));
  const draw = () => {
    members.forEach(({ actor, poser, overlays }, index) => {
      const pose = poses[index];
      if (pose) {
        actor.pose(pose, poser.grip);
        overlays.update(pose, aids);
      }
    });
  };
  draw();
  return {
    arrange,
    members,
    framedAspect(view) {
      if (members.length < 2 || !config.sideBySide) {
        return 0;
      }
      const aspects = loaded
        ? SIDE_BY_SIDE_LOADED_MIN_FRAMED_ASPECT
        : SIDE_BY_SIDE_MIN_FRAMED_ASPECT;
      return aspects[LAYOUT_AXIS[view]];
    },
    showProgress(progress) {
      poses = members.map(({ poser }) => poser.poseAt(progress));
      draw();
    },
    labels() {
      return members.flatMap(({ actor, poser, overlays }, index) => {
        const pose = poses[index];
        if (!pose) {
          return [];
        }
        return sceneLabels(actor.model, pose, poser.kind, aids).map((label) => ({
          ...label,
          actor: index,
          anchor: add(label.anchor, overlays.object.position),
        }));
      });
    },
    setAids(next) {
      aids = next;
      draw();
    },
  };
}
