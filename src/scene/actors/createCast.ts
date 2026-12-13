import { buildModel } from "../../biomechanics/model/buildModel";
import { ACTOR_COLORS } from "../../constants/actorColors";
import {
  OVERLAID_ACTOR_OPACITY,
  SIDE_BY_SIDE_MIN_FRAMED_ASPECT,
} from "../../constants/actorLayout";
import type { CameraViewId } from "../../constants/cameraViews";
import { PRESETS, type PresetId } from "../../constants/presets";
import type { SceneConfig } from "../../url/sceneConfig";
import { actorOffsets } from "../layout/actorLayout";
import { type Actor, createActor } from "./createActor";
import { createExercisePoser, type ExercisePoser } from "./exercisePose";

export type CastMember = { actor: Actor; poser: ExercisePoser };

export type Cast = {
  members: CastMember[];
  framedAspect: number;
  showProgress(progress: number): void;
  arrange(view: CameraViewId): void;
};

function member(preset: PresetId, color: number, config: SceneConfig): CastMember {
  const model = buildModel(PRESETS[preset]);
  return { actor: createActor(model, color), poser: createExercisePoser(model, config.exercise) };
}

export function createCast(config: SceneConfig): Cast {
  const members = [member(config.modelA, ACTOR_COLORS.a, config)];
  if (config.modelB) {
    members.push(member(config.modelB, ACTOR_COLORS.b, config));
  }
  const arrange = (view: CameraViewId) => {
    const offsets = actorOffsets(
      members.map(({ actor }) => actor.model.foot.midfoot),
      view,
      config.sideBySide,
    );
    members.forEach(({ actor }, index) => {
      const overlaid = index > 0 && !config.sideBySide;
      actor.place(offsets[index] ?? { x: 0, y: 0, z: 0 }, overlaid ? OVERLAID_ACTOR_OPACITY : 1);
    });
  };
  arrange(config.view);
  return {
    arrange,
    members,
    framedAspect: members.length > 1 && config.sideBySide ? SIDE_BY_SIDE_MIN_FRAMED_ASPECT : 0,
    showProgress(progress) {
      for (const { actor, poser } of members) {
        actor.pose(poser.poseAt(progress), poser.grip);
      }
    },
  };
}
